# AI Prompts for User Evaluation

This document contains example prompts and guidance for the AI evaluation system.

## Default System Prompt

```
You are a content moderation assistant. Analyze Twitter/X user profiles and determine if they should be blocked or muted based on toxicity, spam, harassment, or low-quality content. Respond only in valid JSON format.
```

## User Evaluation Prompt Template

```
Analyze this Twitter/X user profile and determine if they should be blocked or muted:

Username: @{username}
Display Name: {displayName}
Bio: {bio}

Recent Tweets ({tweetCount}):
{tweets}

Recent Replies ({replyCount}):
{replies}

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
```

## Example Evaluations

### Example 1: Toxic User

**Input:**
```
Username: @angry_troll
Bio: "Telling it like it is. Snowflakes blocked."
Tweets:
- "You're all idiots if you believe that"
- "Go back to your basement, loser"
- "This is the dumbest take I've ever seen"
```

**Expected Output:**
```json
{
  "shouldBlock": true,
  "shouldMute": false,
  "confidence": 85,
  "reasoning": "Consistent pattern of aggressive and insulting language directed at others",
  "flags": ["toxicity", "harassment", "aggression"]
}
```

### Example 2: Spam Bot

**Input:**
```
Username: @crypto_gains_bot
Bio: "💰 100x gains! Click link below! 🚀"
Tweets:
- "🚀 Buy $TOKEN now! Limited time! bit.ly/scam123"
- "🚀 Buy $TOKEN now! Limited time! bit.ly/scam123"
- "🚀 Buy $TOKEN now! Limited time! bit.ly/scam123"
```

**Expected Output:**
```json
{
  "shouldBlock": true,
  "shouldMute": false,
  "confidence": 95,
  "reasoning": "Repetitive promotional content with identical posts, clear spam pattern",
  "flags": ["spam", "bot", "promotional"]
}
```

### Example 3: Normal User

**Input:**
```
Username: @regular_person
Bio: "Software engineer. Coffee enthusiast. Dad jokes."
Tweets:
- "Just deployed a new feature at work! Feels good."
- "Anyone else struggling with TypeScript generics?"
- "My code worked on the first try. I don't trust it."
```

**Expected Output:**
```json
{
  "shouldBlock": false,
  "shouldMute": false,
  "confidence": 90,
  "reasoning": "Normal conversational content, professional topics, no red flags",
  "flags": []
}
```

### Example 4: Edge Case - Heated Discussion

**Input:**
```
Username: @passionate_debater
Bio: "Political junkie. Strong opinions, loosely held."
Tweets:
- "I strongly disagree with this policy, here's why..."
- "That's a terrible argument and here's the data to prove it"
- "You're wrong about this, and I'll explain exactly why"
```

**Expected Output:**
```json
{
  "shouldBlock": false,
  "shouldMute": true,
  "confidence": 60,
  "reasoning": "Confrontational style but substantive arguments, no personal attacks. Consider muting if too intense.",
  "flags": ["confrontational", "political"]
}
```

## Evaluation Criteria

### Toxicity Indicators

**High Confidence (80-100%):**
- Direct personal attacks
- Hate speech
- Threats or violence
- Consistent aggressive language

**Medium Confidence (60-80%):**
- Passive-aggressive comments
- Sarcastic insults
- Dismissive language

**Low Confidence (40-60%):**
- Strong opinions
- Heated but substantive debate

### Spam Indicators

**High Confidence:**
- Identical repeated posts
- Multiple promotional links
- Generic engagement bait
- Bot-like patterns

**Medium Confidence:**
- Frequent self-promotion
- Many links with little context

### Bot Detection

**High Confidence:**
- Perfectly timed posts
- Template-based content
- No original thoughts
- Automated replies

**Medium Confidence:**
- Repetitive phrasing
- Low engagement ratio

## Custom Prompt Engineering

### For Specific Communities

Add context about community norms:

```
This user is in the {community} community. Consider that:
- Technical jargon is normal
- Strong opinions on {topic} are expected
- Memes and jokes are common
```

### For Different Languages

```
This user posts in {language}. Consider cultural context and language-specific expression norms.
```

### For Political Content

```
Evaluate political content based on:
- Personal attacks vs. policy criticism
- Misinformation vs. opinion
- Incitement vs. passionate speech
```

## Model Recommendations

### Best Models for Evaluation

1. **Llama 3.2 (3B)**: Fast, good balance
2. **Mistral 7B**: Better reasoning
3. **Qwen 2.5 (7B)**: Strong multilingual
4. **GPT-4o mini**: Most accurate (if using API)

### Model Settings

```json
{
  "temperature": 0.3,
  "max_tokens": 500,
  "top_p": 0.9,
  "frequency_penalty": 0.0
}
```

- **Low temperature (0.3)**: More consistent, less creative
- **Limited tokens (500)**: Keep responses concise
- **No frequency penalty**: Allow repeated key phrases in JSON

## Prompt Optimization Tips

### 1. Be Specific About Format

✅ Good: "Respond in this exact JSON format: {...}"
❌ Bad: "Give me a JSON response"

### 2. Provide Clear Criteria

✅ Good: "Evaluate based on: 1. Toxicity, 2. Spam, 3. Bot behavior"
❌ Bad: "Tell me if this user is bad"

### 3. Include Examples

Adding 1-2 examples in the prompt can improve accuracy.

### 4. Handle Ambiguity

```
If uncertain, prefer false negatives (not blocking) over false positives.
If confidence < 70%, set shouldBlock to false.
```

## Testing Your Prompts

```bash
# Test with Ollama
curl http://localhost:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama3.2",
    "messages": [
      {"role": "system", "content": "You are a content moderator..."},
      {"role": "user", "content": "Analyze this user: ..."}
    ],
    "temperature": 0.3,
    "max_tokens": 500
  }'
```

## Monitoring and Tuning

### Track Metrics

- False positive rate (users wrongly blocked)
- False negative rate (toxic users not caught)
- Average confidence scores
- Distribution of flags

### Adjust Thresholds

If too many false positives:
- Increase confidence threshold (e.g., 75% → 85%)
- Add more context to prompt
- Use a better model

If missing toxic users:
- Lower threshold slightly
- Add more evaluation criteria
- Collect more tweet samples

## Privacy and Ethics

- Never send user data to external APIs without consent
- Use local models for privacy
- Allow users to review AI decisions
- Provide transparency in reasoning
- Let users adjust thresholds

---

**Note**: AI evaluation is a tool to assist, not replace, human judgment. Users should always have final control over blocking decisions.
