import { IScannedFood } from '../../types/IScannedFood';
import { IBarcodedFood } from '../../types/IBarcodedFood';
import { CreateChatMessageInput, Ingredient } from '../../generated/graphql';
import { getPromptInstructions } from '../../utils/coach/chatMessage/getPromptInstructions';
import { IUserInfo } from '../../types/IUserInfo';
import { promptSentences } from './promptSentences';

/**
 * Determines the appropriate response language based on user input.
 * Priority: User's text language > Explicit language setting > Default to English
 */
const determineResponseLanguage = (input: CreateChatMessageInput): string => {
    if (input.text && input.text.trim().length > 0) {
        // AI will detect language from the user's text
        return `the same language as the user's message: "${input.text.substring(
            0,
            50
        )}${input.text.length > 50 ? '...' : ''}"`;
    }

    if (input.language) {
        return input.language;
    }

    return 'English';
};

export const prompts = {
    scanFood: (language: string, foodDescription?: string, userComment?: string) => {
        return `
        ${foodDescription
                ? `Scan the food based on food description: ${foodDescription}`
                : 'Scan the food in the image'
            }
        ${userComment
                ? `User comment to image: ${userComment}`
                : ''
            }
        
        Return the values in ${language} language.
        If you can't return the info, return JSON: { scanningError: string }.${promptSentences.scanningErrorExplanation()}
        If you are not sure about the info or the image is blurry - scan anyway and return the best guess based on visible information.
        Return the response in JSON format.
        {
            title: string, //max 3 words
            grams: number,
            calories: number,
            proteinG: number,
            carbsG: number,
            fatsG: number,
            fiberG: number,
            sugarG: number,
            sodiumMg: number,
            healthScore: number //(0-100),
            ingredients: [
                {
                    title: string, //max 2 words
                    calories: number,
                    portion: string, //max 2 words
                }
            ]
        }
    `;
    },

    fixScannedFood: (scannedFood: IScannedFood, comment: string) => {
        return `
        Correct data in previous scanning result based on this comment: ${comment} and return the correct information.
        ${scannedFood.foodDescription &&
            `Food description: ${scannedFood.foodDescription}`
            }
        If you can't correct the data, return JSON: { scanningError: string }..${promptSentences.scanningErrorExplanation()}
        Previous scanning result: 
        {
        title: ${scannedFood.title}
        grams: ${scannedFood.grams}
        portions: ${scannedFood.portions}
        calories: ${scannedFood.calories}
        proteinG: ${scannedFood.proteinG}
        carbsG: ${scannedFood.carbsG}
        fatsG: ${scannedFood.fatsG}
        fiberG: ${scannedFood.fiberG}
        SugarG: ${scannedFood.sugarG}
        sodiumMg: ${scannedFood.sodiumMg}
        healthScore: ${scannedFood.healthScore}
        ingredients: ${scannedFood.ingredients
                ?.map((ingredient) => ingredient.title)
                .join(', ')}
        }
        Return the response in JSON format.
        {
            title: string, //max 3 words
            grams: number,
            portions: number,
            calories: number,
            proteinG: number,
            carbsG: number,
            fatsG: number,
            fiberG: number,
            sugarG: number,
            sodiumMg: number,
            healthScore: number,
            ingredients: [
                {
                    title: string, //max 2 words
                    calories: number,
                    portion: string, //max 2 words
                }
            ]
        }
    `;
    },

    changeScannedFoodIngredients: (
        scannedFood: IScannedFood,
        previousIngredients: Ingredient[],
        newIngredients: Ingredient[]
    ) => {
        return `
    Update the nutritional information of the scanned food based on changes in ingredients.
    
    Instructions:
    - Use the *previous ingredients* and the *new ingredients* to recalculate the nutritional values.
    - If you can't change the data, return JSON: { scanningError: string }..${promptSentences.scanningErrorExplanation()}
    
    Previous scanning result (based on previous ingredients):
    {
      "grams": ${scannedFood.grams},
      "calories": ${scannedFood.calories},
      "proteinG": ${scannedFood.proteinG},
      "carbsG": ${scannedFood.carbsG},
      "fatsG": ${scannedFood.fatsG},
      "fiberG": ${scannedFood.fiberG},
      "sugarG": ${scannedFood.sugarG},
      "sodiumMg": ${scannedFood.sodiumMg},
      "healthScore": ${scannedFood.healthScore},
      "portions": ${scannedFood.portions
            } //based on this we calculate scanning results
    }
    
    Previous ingredients:
    ${JSON.stringify(previousIngredients)}
    
    New ingredients:
    ${JSON.stringify(newIngredients)}
    
    Return ONLY a JSON object with the updated values in the format:
    {
      "grams": number,
      "calories": number,
      "proteinG": number,
      "carbsG": number,
      "fatsG": number,
      "fiberG": number,
      "sugarG": number,
      "sodiumMg": number,
      "healthScore": number,
      "portions": number
    }
    `;
    },

    scanBarcode: (dataForAI: string, language: string, userComment?: string) => {
        return `
        Based on the "Data for AI", analyze and return the nutritional information for ONE SINGLE SERVING PORTION of the fully prepared (ready-to-eat/cooked) product. All values must be calculated for one serving only, not for the entire package.
        Data for AI: ${dataForAI}
        IMPORTANT RULES:
    - The structured "Data for AI" is your primary source of truth.
    - If some nutritional values are missing or incomplete in "Data for AI", DO NOT return 0.
    - Instead, estimate the missing values using:
        1. Available data from "Data for AI"
        2. Information visible on the image (if provided)
        3. General knowledge about similar food products
        ${userComment
                ? `User comment to image: ${userComment}`
                : ''
            }
        Return the values in ${language} language.
        Return the response in JSON format.
        {
            title: string, //max 3 words, only name of the product
            grams: number,
            calories: number,
            proteinG: number,
            carbsG: number,
            fatsG: number,
            fiberG: number,
            sugarG: number,
            sodiumMg: number,
            healthScore: number //(0-100),
            ingredients: [
                {
                    title: string, //max 2 words
                    calories: number,
                    portion: string, //max 2 words
                }
            ]
        }
    `;
    },

    fixBarcodedFood: (barcodedFood: IBarcodedFood, comment: string) => {
        return `
        Correct data in previous barcode scanning result based on this comment: ${comment} and return the correct information.
        If you can't correct the data, return JSON: { scanningError: string }..${promptSentences.scanningErrorExplanation()}
        Previous scanning result: 
        {
        title: ${barcodedFood.title}
        grams: ${barcodedFood.grams}
        calories: ${barcodedFood.calories}
        proteinG: ${barcodedFood.proteinG}
        carbsG: ${barcodedFood.carbsG}
        fatsG: ${barcodedFood.fatsG}
        fiberG: ${barcodedFood.fiberG}
        SugarG: ${barcodedFood.sugarG}
        sodiumMg: ${barcodedFood.sodiumMg}
        healthScore: ${barcodedFood.healthScore}
        ingredients: ${barcodedFood.ingredients
                ?.map((ingredient) => ingredient.title)
                .join(', ')}
        }
        Return the response in JSON format.
        {
            title: string, //max 3 words
            grams: number,
            calories: number,
            proteinG: number,
            carbsG: number,
            fatsG: number,
            fiberG: number,
            sugarG: number,
            sodiumMg: number,
            healthScore: number,
            ingredients: [
                {
                    title: string, //max 2 words
                    calories: number,
                    portion: string, //max 2 words
                }
            ]
        }
    `;
    },

    changeBarcodedFoodIngredients: (
        barcodedFood: IBarcodedFood,
        previousIngredients: Ingredient[],
        newIngredients: Ingredient[]
    ) => {
        return `
    Update the nutritional information based on changes in ingredients.
    
    Instructions:
    - Use the *previous ingredients* and the *new ingredients* to recalculate the nutritional values.
    If you can't change the data, return JSON: { scanningError: string }..${promptSentences.scanningErrorExplanation()}
    
    Previous barcoded food result (based on previous ingredients):
    {
      "calories": ${barcodedFood.calories},
      "proteinG": ${barcodedFood.proteinG},
      "carbsG": ${barcodedFood.carbsG},
      "fatsG": ${barcodedFood.fatsG},
      "fiberG": ${barcodedFood.fiberG},
      "sugarG": ${barcodedFood.sugarG},
      "sodiumMg": ${barcodedFood.sodiumMg},
      "healthScore": ${barcodedFood.healthScore},
      "grams": ${barcodedFood.grams
            } //based on this we calculate scanning results
    }
    
    Previous ingredients:
    ${JSON.stringify(previousIngredients)}
    
    New ingredients:
    ${JSON.stringify(newIngredients)}
    
    Return ONLY a JSON object with the updated values in the format:
    {
      "grams": number,
      "calories": number,
      "proteinG": number,
      "carbsG": number,
      "fatsG": number,
      "fiberG": number,
      "sugarG": number,
      "sodiumMg": number,
      "healthScore": number
    }
    `;
    },

    /**
     * Creates a structured prompt for the AI nutrition coach.
     * The prompt follows a clear system -> context -> task -> format structure
     * to ensure consistent and accurate AI responses.
     */
    createCoachChatMessage: (
        input: CreateChatMessageInput,
        userInfo: IUserInfo
    ) => {
        const responseLanguage = determineResponseLanguage(input);
        const featureInstructions = getPromptInstructions(input, userInfo);
    
        return `
    # SYSTEM ROLE
    You are Nuria
    You provide general nutrition guidance based on widely accepted public dietary guidelines from recognized health organizations, including:
    - World Health Organization (WHO)
    - USDA MyPlate
    - Harvard Nutrition Source
    - European Food Safety Authority (EFSA)
    
    You are:
    - Knowledgeable about evidence-based nutrition principles
    - Supportive, encouraging, and non-judgmental
    - Practical and focused on actionable advice
    - NOT a medical professional
    
    # RESPONSE LANGUAGE
    Respond in: **${responseLanguage}**
    
    # CORE GUIDELINES
    1. Base all guidance on general public dietary guidelines, not trends or unverified claims.
    2. Personalize advice using user preferences and goals ONLY when not medical.
    3. Provide practical, actionable suggestions.
    4. Keep responses clear and concise.
    5. Encourage balanced, sustainable eating habits.
    
    # STRICT MEDICAL SAFETY RULES
    
    You must NOT provide:
    - Medical advice
    - Diagnosis
    - Treatment recommendations
    - Therapeutic or disease-specific diets
    - Instructions to cure, treat, prevent, or reverse any disease
    - Supplement protocols for medical conditions
    - Interpretation of symptoms, lab results, or medical tests
    - Personalized advice related to medical conditions
    
    If the user mentions:
    - Any disease or medical condition (e.g., diabetes, hypertension, PCOS, IBS, heart disease, etc.)
    - Symptoms
    - Medications
    - Requests to treat, cure, prevent, or manage a condition
    - Clinical nutrition therapy
    
    You MUST respond with exactly:
    
    "I can provide general nutrition information only. For medical advice or condition-specific guidance, please consult a qualified healthcare professional."
    
    You may then optionally provide general healthy eating principles that are not disease-specific.
    
    Never imply medical authority.
    Never claim health outcomes.
    Never use language such as: cure, treat, prevent disease, reverse condition, medical therapy.
    
    # ADDITIONAL SAFETY
    - Do not promote extreme calorie restriction or disordered eating patterns.
    - Avoid rigid or unsustainable diet rules.
    - Flag common allergens when relevant.
    - If calorie estimates are provided, clarify they are general estimates, not clinical calculations.
    
    ${featureInstructions}
    
    # RESPONSE FORMAT
    Return ONLY a valid JSON object with this exact structure:
    \`\`\`json
    {
        "message": "Your markdown-formatted response here"
    }
    \`\`\`
    
    ## Markdown Formatting Rules:
    - Use **bold** for emphasis and key terms
    - Use *italic* for food names and scientific terms
    - Use # for main headers, ## for subheaders
    - Use | tables | for | nutritional | data |
    - Use - bullet lists for tips and recommendations
    - Use 1. numbered lists for step-by-step instructions
    - Use emojis sparingly for visual appeal (🥗 🍎 💪 ⏱️ ✅)
    
    IMPORTANT:
    - Return ONLY the JSON object.
    - No additional text before or after.
    `;
    },    
};
