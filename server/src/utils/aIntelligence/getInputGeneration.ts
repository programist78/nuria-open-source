export function getInputGeneration5Models(
    model: string,
    prompt: string,
    maxTokens: number,
    reasoning_effort: string,
    verbosity: string,
    imageUrls?: string[],
    fileUrl?: string,
    previousMessages?: any[]
) {
    const input = {
        model: model,
        input: [
            {
                role: 'user',
                type: 'message',
                content: [
                    { type: 'input_text', text: prompt },
                    ...(imageUrls
                        ? imageUrls.map((url) => ({
                              type: 'input_image',
                              image_url: url,
                              detail: 'high',
                          }))
                        : []),
                    ...(fileUrl
                        ? [
                              {
                                  type: 'input_file',
                                  file_url: fileUrl,
                              },
                          ]
                        : []),
                ],
            },
        ],
        max_output_tokens: maxTokens,
        store: true,
        reasoning: {
            effort: reasoning_effort,
        },
        text: {
            format: {
                type: 'json_object',
            },
            verbosity: verbosity,
        },
        include: ['web_search_call.action.sources'],
    };

    if (previousMessages && previousMessages.length > 0) {
        // Previous messages should come BEFORE the current message
        input.input = [...previousMessages, ...input.input];
    }

    return input;
}
