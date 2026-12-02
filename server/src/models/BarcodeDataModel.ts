import mongoose, { Schema } from 'mongoose';
import { BarcodeDataProvider, IBarcodeData } from '../types/IBarCodeData';

const barcodeDataSchema: Schema = new Schema<IBarcodeData>(
    {
        code: {
            type: String,
            required: true,
        },
        rowData: {
            type: String,
            required: true,
        },
        provider: {
            type: String,
            required: true,
            default: BarcodeDataProvider.BARCODE_LOOKUP,
            enum: Object.values(BarcodeDataProvider),
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'barcodeData',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const BarcodeDataModel = mongoose.model<
    IBarcodeData,
    mongoose.Model<IBarcodeData>
>('BarcodeData', barcodeDataSchema);

export default BarcodeDataModel;
