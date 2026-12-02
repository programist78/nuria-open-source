import { config } from '../../constants/config/env';
import { BarcodeDataProvider } from '../../types/IBarCodeData';

const BARCODE_LOOKUP_BASE_URL = 'https://api.barcodelookup.com/v3/products';
const OPEN_PRODUCTS_BASE_URL = 'https://world.openfoodfacts.org/api/v2/product';
const GO_UPC_BASE_URL = 'https://go-upc.com/api/v1/code';

export const getBarcodeInfo = async (
    code: string
): Promise<{ isError: boolean; error: string; data: any; provider: BarcodeDataProvider }> => {
    try {
        if (config.BARCODE_LOOKUP_API_KEY) {
            const barcodeLookupInfo = await getBarcodeLookupInfoFromBarcodeLookup(code);
            if (!barcodeLookupInfo.isError) return barcodeLookupInfo;
        }

        const openProductsInfo = await getBarcodeInfoFromOpenProducts(code);
        if (openProductsInfo.isError && config.GO_UPC_API_KEY) {
            return await getBarcodeInfoFromGoUpc(code);
        }
        return openProductsInfo;
    } catch (error) {
        console.error('Error fetching barcode info:', error);
        return {
            isError: true,
            error: 'Error fetching barcode info',
            data: null,
            provider: BarcodeDataProvider.NOT_SET,
        };
    }
};

export const getBarcodeLookupInfoFromBarcodeLookup = async (
    code: string
): Promise<{ isError: boolean; error: string; data: any; provider: BarcodeDataProvider }> => {
    try {
        const url = `${BARCODE_LOOKUP_BASE_URL}?barcode=${code}&formatted=y&key=${config.BARCODE_LOOKUP_API_KEY}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Check response status before parsing JSON
        if (!response.ok) {
            return {
                isError: true,
                error: `Barcode Lookup API error: ${response.status} ${response.statusText}`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim().length === 0) {
            return {
                isError: true,
                error: 'Barcode Lookup API returned empty response',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        // Parse JSON safely
        let data;
        try {
            data = JSON.parse(text);
        } catch (jsonError) {
            console.error('Error parsing Barcode Lookup response:', jsonError);
            return {
                isError: true,
                error: 'Invalid JSON response from Barcode Lookup API',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        if (!data.products || data.products.length === 0) {
            return {
                isError: true,
                error: `Barcode not found in Barcode Lookup`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        return { isError: false, error: '', data: data, provider: BarcodeDataProvider.BARCODE_LOOKUP };
    } catch (error) {
        console.error('Error fetching barcode info:', error);
        return {
            isError: true,
            error: 'Error fetching barcode info',
            data: null,
            provider: BarcodeDataProvider.NOT_SET,
        };
    }
};

export const getBarcodeInfoFromOpenProducts = async (
    code: string
): Promise<{ isError: boolean; error: string; data: any; provider: BarcodeDataProvider }> => {
    try {
        const url = `${OPEN_PRODUCTS_BASE_URL}/${code}?fields=product_name,nutriscore_data,product_quantity,product_quantity_unit`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'User-Agent': 'Nuria/1.0',
            },
        });

        // Check response status before parsing JSON
        if (!response.ok) {
            return {
                isError: true,
                error: `Open Products API error: ${response.status} ${response.statusText}`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };  
        }

        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim().length === 0) {
            return {
                isError: true,
                error: 'Open Products API returned empty response',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        // Parse JSON safely
        let data;
        try {
            data = JSON.parse(text);
        } catch (jsonError) {
            console.error('Error parsing Open Products response:', jsonError);
            return {
                isError: true,
                error: 'Invalid JSON response from Open Products API',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        if (!data.product) {
            return {
                isError: true,
                error: `Product not found in Open Products`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        return { isError: false, error: '', data: data.product, provider: BarcodeDataProvider.OPEN_PRODUCTS };
    } catch (error) {
        console.error('Error fetching barcode info:', error);
        return {
            isError: true,
            error: 'Error fetching barcode info',
            data: null,
            provider: BarcodeDataProvider.NOT_SET,
        };
    }
};

export const getBarcodeInfoFromGoUpc = async (
    code: string
): Promise<{ isError: boolean; error: string; data: any; provider: BarcodeDataProvider }> => {
    try {
        const url = `${GO_UPC_BASE_URL}/${code}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.GO_UPC_API_KEY}`,
            },
        });

        // Check response status before parsing JSON
        if (!response.ok) {
            return {
                isError: true,
                error: `Go-UPC API error: ${response.status} ${response.statusText}`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim().length === 0) {
            return {
                isError: true,
                error: 'Go-UPC API returned empty response',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        // Parse JSON safely
        let data;
        try {
            data = JSON.parse(text);
        } catch (jsonError) {
            console.error('Error parsing Go-UPC response:', jsonError);
            return {
                isError: true,
                error: 'Invalid JSON response from Go-UPC API',
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        if (!data.product) {
            return {
                isError: true,
                error: `Product not found in Go-UPC`,
                data: null,
                provider: BarcodeDataProvider.NOT_SET,
            };
        }

        return { isError: false, error: '', data: data, provider: BarcodeDataProvider.GO_UPC };
    } catch (error) {
        console.error('Error fetching barcode info from Go-UPC:', error);
        return {
            isError: true,
            error: 'Error fetching barcode info from Go-UPC',
            data: null,
            provider: BarcodeDataProvider.NOT_SET,
        };
    }
};
