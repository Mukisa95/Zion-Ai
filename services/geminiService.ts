import { GoogleGenAI, Content, Part, Type } from "@google/genai";
import { TranscriptionOption } from "../types";
import { marked } from 'marked';
import mammoth from 'mammoth';


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const TEXT_MODEL = 'gemini-2.5-flash';
const VISION_MODEL = 'gemini-2.5-pro'; 

// Helper function to convert File to a Gemini Part
export const fileToGenerativePart = async (file: File): Promise<Part> => {
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        // Use the HTML content as a text part, as Gemini doesn't directly process .docx
        return { text: `DOCX Content: ${result.value}` };
    }

    const base64EncodedData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    return {
        inlineData: {
            data: base64EncodedData,
            mimeType: file.type,
        },
    };
};

const getBasePrompt = (option: TranscriptionOption) => {
    return `You are an expert transcriber and document formatter. Your task is to process the content from the provided images, PDFs, or DOCX documents and return a well-structured JSON object.

    Follow these rules precisely:
    1.  **Output Format:** Your entire response MUST be a single, valid JSON object that adheres to the provided schema. Do not include any text, markdown, or explanations outside of this JSON object.
    2.  **HTML Formatting:** The 'html' field in the JSON should contain clean, semantic HTML.
        *   Preserve original text formatting like **bold** (\`<strong>\`), *italic* (\`<em>\`), and <u>underline</u> (\`<u>\`).
        *   Preserve text alignment (left, center, right) using inline CSS styles (e.g., \`<p style="text-align:center;">...</p>\`).
        *   **Reflow Paragraphs:** Do NOT preserve unnatural line breaks within paragraphs. Text should flow continuously from margin to margin.
        *   **Preserve Blank Lines:** If the original document has intentional blank lines (e.g., for answers in an exam), represent them as empty paragraphs (\`<p>&nbsp;</p>\`).
    3.  **Error Detection:** Analyze the document for spelling and grammar errors and list them in the 'errors' array.

    Here is the specific user request:
    `;
};


const getTranscriptionPrompt = (option: TranscriptionOption): string => {
    const basePrompt = getBasePrompt(option);

    switch (option) {
        case 'original':
            return `${basePrompt} Transcribe the content faithfully as it appears. Identify and list all potential errors in the 'errors' array, but DO NOT correct them in the main 'html' output.`;
        case 'correct':
            return `${basePrompt} Transcribe the content, but correct any spelling and grammar mistakes directly in the 'html' output. For each correction you make, add an entry to the 'errors' array with the 'original' text and your 'suggestion'.`;
        case 'organize':
            return `${basePrompt} Transcribe the content and structure it logically. Use headings (h2, h3), paragraphs (p), and lists (ul, ol, li) to improve readability. Correct any errors you find and list them in the 'errors' array.`;
        case 'summarize':
            // This case has a different instruction set
            return `Analyze the content in the provided files and generate a concise summary. The summary should capture the key points. Return a JSON object with the summary in the 'html' field and an empty 'errors' array. The HTML should be well-formatted.`;
    }
};

const transcriptionSchema = {
    type: Type.OBJECT,
    properties: {
        html: { type: Type.STRING, description: "The transcribed content formatted as clean, semantic HTML." },
        errors: {
            type: Type.ARRAY,
            description: "A list of any spelling or grammar errors found.",
            items: {
                type: Type.OBJECT,
                properties: {
                    original: { type: Type.STRING, description: "The original text with the error." },
                    suggestion: { type: Type.STRING, description: "The corrected version." },
                },
                required: ['original', 'suggestion']
            }
        }
    },
    required: ['html', 'errors']
};

export const transcribeFiles = async (files: File[], option: TranscriptionOption): Promise<{ html: string; errors: Omit<import("../types").TranscriptionError, 'id'>[] }> => {
    const fileParts = await Promise.all(files.map(fileToGenerativePart));
    const prompt = getTranscriptionPrompt(option);
    const contents: Part[] = [{ text: prompt }, ...fileParts];

    const response = await ai.models.generateContent({
        model: VISION_MODEL,
        contents: { parts: contents },
        config: { responseMimeType: "application/json", responseSchema: transcriptionSchema }
    });

    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP' && finishReason !== 'MAX_TOKENS') {
        const safetyMessage = response.promptFeedback?.blockReasonMessage;
        throw new Error(`The request was blocked by the API. Reason: ${finishReason}. ${safetyMessage ? `Details: ${safetyMessage}`: ''}`);
    }

    if (!response.text) {
        throw new Error("The AI returned an empty response. Please try again.");
    }

    try {
        const jsonText = response.text.trim();
        const match = jsonText.match(/```json\n([\s\S]*?)\n```|({[\s\S]*})/);
        if (!match) throw new Error("Could not find a valid JSON object in the response.");
        const parsableText = match[1] || match[2];
        return JSON.parse(parsableText);
    } catch (e) {
        console.error("Failed to parse JSON response:", response.text, e);
        throw new Error("The AI returned an invalid response. Please try again.");
    }
};

export const sendChatMessageStream = async function* (
    history: Content[],
    message: string,
    files: File[]
): AsyncGenerator<string, void, undefined> {
    const model = files.length > 0 ? VISION_MODEL : TEXT_MODEL;
    const fileParts = await Promise.all(files.map(fileToGenerativePart));
    const userParts: Part[] = [{ text: message }, ...fileParts];
    const contentRequest: Content[] = [...history, { role: 'user', parts: userParts }];

    const responseStream = await ai.models.generateContentStream({
        model,
        contents: contentRequest,
    });
    
    for await (const chunk of responseStream) {
        if (chunk && chunk.text) {
            yield chunk.text;
        }
    }
}

const getStudyToolPrompt = (tool: 'guide' | 'qa' | 'notes', prompt: string): string => {
    const baseInstruction = "You are a helpful AI study assistant. Your response must be in well-formatted, clean, semantic HTML. Use headings, paragraphs, lists, and other appropriate tags to make the content clear and readable. Do not include `<html>` or `<body>` tags.";
    switch (tool) {
        case 'guide':
            return `${baseInstruction} Create a detailed marking guide based on the following topic/questions. If documents are provided, use them as the primary context. Topic/Questions: "${prompt}"`;
        case 'qa':
            return `${baseInstruction} Provide a detailed answer to the following question. If documents are provided, use them as the primary context for your answer. Question: "${prompt}"`;
        case 'notes':
            return `${baseInstruction} Create comprehensive study notes on the following topic. Structure them logically with headings, bullet points, and clear explanations. If documents are provided, synthesize the notes from their content. Topic: "${prompt}"`;
    }
}

export const generateStudyToolContent = async (
    tool: 'guide' | 'qa' | 'notes',
    prompt: string,
    files: File[]
): Promise<string> => {
    const fileParts = await Promise.all(files.map(fileToGenerativePart));
    const toolPrompt = getStudyToolPrompt(tool, prompt);
    const parts: Part[] = [{ text: toolPrompt }, ...fileParts];

    const response = await ai.models.generateContent({
        model: files.length > 0 ? VISION_MODEL : TEXT_MODEL,
        contents: { parts },
    });
    
    return response.text.trim();
};

const getAiActionPrompt = (action: string, subAction: string | null, nestedSubAction: string | null, text: string, customInput: string | null): string => {
    const base = `You are an expert editor and writing assistant. Perform the requested action on the following text. Return ONLY the resulting HTML content, without any preamble, explanation, or markdown formatting. Text: """${text}"""\n\nAction:`;

    if (action === 'Answer Question(s)') {
        let questionPrompt = "Re-state the question(s) from the text, preserving their original formatting and numbering, and then provide the answer(s) directly afterward, as if filling in an exam. ";
        switch (subAction) {
            case 'Direct': return `${base} ${questionPrompt} Provide a direct, complete answer.`;
            case 'Options': return `${base} ${questionPrompt} Provide all possible answer options.`;
            case 'Explanation': return `${base} ${questionPrompt} Provide an answer and then explain it thoroughly. For math, show a step-by-step working.`;
            case 'Key Points': return `${base} ${questionPrompt} Provide an answer and then explain the key points in that answer.`;
        }
    }
    if (action === 'Summarize') {
        switch (subAction) {
            case 'As Bullets': return `${base} Summarize the text as a concise list of bullet points.`;
            case 'As a Paragraph': return `${base} Summarize the text into a single, well-written paragraph.`;
            case 'A Few Sentences': return `${base} Condense the text into just a few essential sentences.`;
            case 'As an ELI5': return `${base} Explain the text in very simple terms, as if for a 5-year-old.`;
        }
    }
    if (action === 'Explain') {
        switch (subAction) {
            case 'Explain Simply': return `${base} Explain the text in simple, clear, and straightforward terms.`;
            case 'With Analysis & Examples': return `${base} Provide a deep analysis of the text, using examples to clarify your points.`;
            case 'Step-by-Step': return `${base} Break down the process or topic in the text into a simple, step-by-step list.`;
            case 'Key Concepts': return `${base} Identify and explain the key concepts or terms within the text.`;
        }
    }
    if (action === 'Improve Writing') {
        if (subAction === 'Style Changes') {
            const style = customInput || nestedSubAction;
            return `${base} Rewrite the text to adopt an '${style}' style.`;
        }
        if (subAction === 'Tone Adjustments') {
            const tone = customInput || nestedSubAction;
            return `${base} Rewrite the text to have a more '${tone}' tone.`;
        }
    }
    if (action === 'Expand') return `${base} Expand on the text, adding more detail, depth, and explanation.`;
    if (action === 'Find Alternatives') return `${base} Rewrite the text in a few different ways, providing alternative phrasings or approaches.`;
    if (action === 'Continue Writing') return `${base} Continue writing from where the text leaves off, following the existing style and context.`;
    
    return `${base} ${action}.`; // Fallback for simple actions
};


export const performAiAction = async (
    action: string,
    subAction: string | null,
    nestedSubAction: string | null,
    text: string,
    customInput: string | null
): Promise<string> => {
    const prompt = getAiActionPrompt(action, subAction, nestedSubAction, text, customInput);
    
    const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
    });
    
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP' && finishReason !== 'MAX_TOKENS') {
        const safetyMessage = response.promptFeedback?.blockReasonMessage;
        throw new Error(`The AI action was blocked. Reason: ${finishReason}. ${safetyMessage ? `Details: ${safetyMessage}`: ''}`);
    }
    
    return response.text?.trim() || '';
};

export const refineAiResult = async (
    originalText: string,
    currentResult: string,
    refinePrompt: string
): Promise<string> => {
    const prompt = `You are an expert editor. A user selected the following text from their document:
"""
${originalText}
"""

An initial AI suggestion was generated:
"""
${currentResult}
"""

Now, the user wants you to refine this suggestion with the following instruction: "${refinePrompt}".

Please generate a new version based on this instruction. Return ONLY the resulting HTML content, without any preamble, explanation, or markdown formatting.`;

    const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
    });
    
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP' && finishReason !== 'MAX_TOKENS') {
        const safetyMessage = response.promptFeedback?.blockReasonMessage;
        throw new Error(`The AI refinement was blocked. Reason: ${finishReason}. ${safetyMessage ? `Details: ${safetyMessage}`: ''}`);
    }
    
    return response.text?.trim() || '';
};