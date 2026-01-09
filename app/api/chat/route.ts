import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  systemPrompt: string;
  userContext?: {
    displayName: string;
    role: string;
    businessName?: string;
    businessIndustry?: string;
    currentSkill?: string;
    currentObjective?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, systemPrompt, userContext } = body;

    // Build the full system prompt with user context
    let fullSystemPrompt = systemPrompt;

    if (userContext) {
      fullSystemPrompt += `\n\n## Current Learner Context
- Name: ${userContext.displayName}
- Role: ${userContext.role}`;

      if (userContext.businessName) {
        fullSystemPrompt += `\n- Business: ${userContext.businessName}`;
      }
      if (userContext.businessIndustry) {
        fullSystemPrompt += `\n- Industry: ${userContext.businessIndustry}`;
      }
      if (userContext.currentSkill) {
        fullSystemPrompt += `\n- Currently learning: ${userContext.currentSkill}`;
      }
      if (userContext.currentObjective) {
        fullSystemPrompt += `\n- Current objective: ${userContext.currentObjective}`;
      }
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: fullSystemPrompt,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    // Extract text from response
    const textContent = response.content.find(block => block.type === 'text');
    let text = textContent?.type === 'text' ? textContent.text : '';

    // Check for mastery marker and strip it from the message
    const masteryMarker = '[MASTERY_DEMONSTRATED]';
    const masteryDemonstrated = text.includes(masteryMarker);

    if (masteryDemonstrated) {
      // Remove the marker from the displayed message
      text = text.replace(masteryMarker, '').trim();
    }

    return NextResponse.json({
      message: text,
      masteryDemonstrated,
      currentObjective: userContext?.currentObjective,
      usage: response.usage,
    });
  } catch (error) {
    console.error('Claude API error:', error);

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred while processing your request' },
      { status: 500 }
    );
  }
}
