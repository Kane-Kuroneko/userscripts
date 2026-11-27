/**
 * 本地 LLM 内容评估
 */

import { settingsManager } from './settings.service';
import { language } from '../i18n';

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

class AIEvaluator {
   private async callLLM(prompt: string): Promise<string> {
      const settings = settingsManager.getSettings();
      if (!settings.aiEnabled) {
         throw new Error('AI evaluation is disabled');
      }

      const response = await GM.xmlHttpRequest({
         method: 'POST',
         url: settings.aiEndpoint,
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
      });

      if (response.status !== 200) {
         throw new Error(`LLM request failed: ${response.status}`);
      }

      const data = JSON.parse(response.responseText);
      return data.choices[0].message.content;
   }

   async evaluateUser(profile: EvaluatedProfile): Promise<AIEvaluation> {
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

      try {
         const response = await this.callLLM(prompt);
         let jsonText = response.trim();
         if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
         }

         const evaluation = JSON.parse(jsonText);
         if (typeof evaluation.shouldBlock !== 'boolean' || typeof evaluation.confidence !== 'number') {
            throw new Error('Invalid AI response format');
         }

         return {
            shouldBlock: evaluation.shouldBlock,
            shouldMute: Boolean(evaluation.shouldMute),
            confidence: Math.min(100, Math.max(0, evaluation.confidence)),
            reasoning: evaluation.reasoning || '—',
            flags: evaluation.flags || [],
         };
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
      const settings = settingsManager.getSettings();
      return (
         settings.aiAutoEvaluate &&
         evaluation.shouldBlock &&
         evaluation.confidence >= settings.aiBlockThreshold
      );
   }
}

export const aiEvaluator = new AIEvaluator();
