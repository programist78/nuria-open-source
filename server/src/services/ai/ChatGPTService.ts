import { getOpenAIClient } from '../../configuration/openai';
import { config } from '../../constants/config/env';
import { getInputGeneration5Models } from '../../utils/aIntelligence/getInputGeneration';
import { ResponseCreateParamsNonStreaming } from 'openai/resources/responses/responses';

class ChatGPTService {
    private readonly foodAnalysisModel = config.OPENAI_FOOD_ANALYSIS_MODEL;

    async analyzeFood(
        prompt: string,
        imageUrls?: string[],
        reasoningEffort: 'medium' | 'high' = 'medium'
    ): Promise<any> {
        const response = await this.chatGPTRequest5Models(
            prompt,
            this.foodAnalysisModel,
            reasoningEffort,
            imageUrls
        );

        if (!response.scanningError || reasoningEffort === 'high') {
            return response;
        }

        return this.chatGPTRequest5Models(
            prompt,
            this.foodAnalysisModel,
            'high',
            imageUrls
        );
    }

    async chatGPTRequest5Models(
        prompt: string,
        model: string,
        reasoningEffort: string,
        imageUrls?: string[],
        fileUrl?: string,
        previousMessages?: any[],
        verbosity: string = 'medium'
    ): Promise<any> {
        try {
            const gptInput = getInputGeneration5Models(
                model,
                prompt,
                5000,
                reasoningEffort,
                verbosity,
                imageUrls,
                fileUrl,
                previousMessages
            );

            const response = await this.chatGPTRequestResponse(
                gptInput as ResponseCreateParamsNonStreaming
            );

            return JSON.parse(response);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    private async chatGPTRequestResponse(
        gptInput: ResponseCreateParamsNonStreaming
    ): Promise<string> {
        try {
            const response = await getOpenAIClient().responses.create(gptInput);
            return response.output_text;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}

const chatGPTService = new ChatGPTService();
export default chatGPTService;
