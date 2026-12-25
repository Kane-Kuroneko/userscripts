/**
 * 本地 LLM 内容评估
 */

import { experimentSettings } from './settings';
import { language } from '../../i18n';
import { locales, type Row } from '../../i18n/catalog';

const requestFailed = ['Request to {endpoint} failed. Check the service and port.', '请求 {endpoint} 失败，请检查服务和端口。', '{endpoint} への接続に失敗しました。サービスとポートを確認してください。', '{endpoint} 요청 실패. 서비스와 포트를 확인하세요.', 'Falló la solicitud a {endpoint}. Comprueba el servicio y el puerto.', 'Échec de la requête vers {endpoint}. Vérifiez le service et le port.', 'Anfrage an {endpoint} fehlgeschlagen. Dienst und Port prüfen.', 'Falha na solicitação a {endpoint}. Verifique o serviço e a porta.'] as const satisfies Row;
const failureMessage = (origin: string) => requestFailed[locales.indexOf(language())].replace('{endpoint}', origin);

export interface EvaluatedProfile {
   userId: string;
   username: string;
   displayName: string;
   bio: string;
   tweets: Array<{ text: string; timestamp: string }>;
   replies: Array<{ text: string; timestamp: string }>;
}

export interface AIEvaluation {
   shouldBlock: boolean;
   shouldMute: boolean;
   confidence: number;
   reasoning: string;
   flags: string[];
}

type Connection = Pick<typeof experimentSettings, 'aiEndpoint' | 'aiModel'>;

class AIEvaluator {
   private async callLLM(prompt: string, settings: Connection): Promise<string> {
      const endpoint = new URL(settings.aiEndpoint);
      if (!['http:', 'https:'].includes(endpoint.protocol) || /(^|\.)(x|twitter)\.com\.?$/i.test(endpoint.hostname)) {
         throw Error(failureMessage(endpoint.origin));
      }
      const response = await GM.xmlHttpRequest({
         redirect: 'error',
         method: 'POST',
         url: settings.aiEndpoint,
         anonymous: true,
         timeout: 60000,
         headers: { 'Content-Type': 'application/json' },
         data: JSON.stringify({
            model: settings.aiModel,
            messages: [
               {
                  role: 'system',
                  content:
                     `You are a content moderation assistant. Analyze Twitter/X user profiles and determine if they should be blocked or muted based on toxicity, spam, harassment, or low-quality content. Respond only in valid JSON format. Write the reasoning in ${language()}.`,
               },
               { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 500,
         }),
      }).catch((cause: unknown) => {
         const detail = typeof cause === 'string' ? cause : cause && typeof cause === 'object'
            ? ['message', 'error', 'statusText'].map(key => Reflect.get(cause, key)).find(value => typeof value === 'string' && value.trim())
            : undefined;
         const hint = failureMessage(new URL(settings.aiEndpoint).origin);
         throw new Error(detail ? `${hint} (${detail})` : hint);
      });

      if (response.status !== 200) {
         throw new Error(`LLM request failed: ${response.status}`);
      }

      const data = JSON.parse(response.responseText);
      const content = data.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) throw new Error('Empty AI response');
      return content;
   }

   private async evaluate(profile: EvaluatedProfile, connection: Connection): Promise<AIEvaluation> {
      const prompt = `
Analyze this Twitter/X user profile and determine if they should be blocked or muted:

Username: @${profile.username}
Display Name: ${profile.displayName}
Bio: ${profile.bio}

Recent Tweets (${profile.tweets.length}):
${profile.tweets.slice(0, 10).map(tweet => `- ${tweet.text}`).join('\n')}

Recent Replies (${profile.replies.length}):
${profile.replies.slice(0, 10).map(reply => `- ${reply.text}`).join('\n')}

Evaluate based on:
1. Toxicity (harassment, hate speech, aggression)
2. Spam patterns (repetitive content, promotional spam)
3. Bot-like behavior (low-quality automated posts)
4. Engagement patterns (trolling, bad-faith arguments)

Respond in this exact JSON format:
{
  "shouldBlock": boolean,
  "shouldMute": boolean,
  "confidence": number (0-100),
  "reasoning": "brief explanation",
  "flags": ["flag1", "flag2"]
}
`;

      const response = await this.callLLM(prompt, connection);
      const text = response.trim();
      const evaluation = JSON.parse(text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)?.[1] ?? text);
      if (!evaluation || typeof evaluation.shouldBlock !== 'boolean' || typeof evaluation.shouldMute !== 'boolean'
         || !Number.isFinite(evaluation.confidence) || evaluation.confidence < 0 || evaluation.confidence > 100
         || typeof evaluation.reasoning !== 'string' || !evaluation.reasoning.trim() || !Array.isArray(evaluation.flags)
         || !evaluation.flags.every((flag: unknown) => typeof flag === 'string')) {
         throw new Error('Invalid AI response format');
      }
      return evaluation;
   }

   testConnection(connection: Connection): Promise<AIEvaluation> {
      return this.evaluate({
         userId: 'sample', username: 'sample_garden', displayName: 'Sample Gardener',
         bio: 'Community gardener sharing growing notes.',
         tweets: [{ text: 'The first basil seedlings are up this week.', timestamp: '' }], replies: [],
      }, connection);
   }

   async evaluateUser(profile: EvaluatedProfile): Promise<AIEvaluation> {
      try {
         if (!experimentSettings.aiEnabled) throw new Error('AI evaluation is disabled');
         return await this.evaluate(profile, experimentSettings);
      } catch (error) {
         console.error('[Twitter Ninja] AI 评估失败:', error);
         return {
            shouldBlock: false,
            shouldMute: false,
            confidence: 0,
            reasoning: 'Evaluation failed',
            flags: ['error'],
         };
      }
   }

   shouldAutoBlock(evaluation: AIEvaluation): boolean {
      const settings = experimentSettings;
      return (
         settings.aiAutoEvaluate &&
         evaluation.shouldBlock &&
         evaluation.confidence >= settings.aiBlockThreshold
      );
   }
}

export const aiEvaluator = new AIEvaluator();
