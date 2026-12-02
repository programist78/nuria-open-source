import BarcodeDataModel from '../models/BarcodeDataModel';
import { getBarcodeInfo } from '../utils/barCode/getBarcodeInfo';

class BarcodeDataService {
    private readonly model: typeof BarcodeDataModel = BarcodeDataModel;

    async getBarcodeDataByCode(
        code: string,
    ): Promise<{ isError: boolean; error: string; data: string | null }> {
        try {
            const barcodeData = await this.model.findOne({ code });
            if (!barcodeData) {
                const barcodeInfoResponse = await getBarcodeInfo(code);
                if (barcodeInfoResponse.isError || !barcodeInfoResponse.data) {
                    return {
                        isError: true,
                        error: barcodeInfoResponse.error,
                        data: null,
                    };
                }

                const newBarcodeData = await this.model.create({
                    rowData: JSON.stringify(barcodeInfoResponse.data),
                    code,
                    provider: barcodeInfoResponse.provider,
                });
                return {
                    isError: false,
                    error: '',
                    data: newBarcodeData.rowData,
                };
            }
            return {
                isError: false,
                error: '',
                data: barcodeData.rowData,
            };
        } catch (error) {
            console.error(error);
            return {
                isError: true,
                error: 'Error fetching barcode data',
                data: null,
            };
        }
    }
}
const barcodeDataService = new BarcodeDataService();
export default barcodeDataService;
