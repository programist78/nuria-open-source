import { Document, Types } from 'mongoose';
import { Ingredient } from '../generated/graphql';

export enum BarcodeDataProvider {
    BARCODE_LOOKUP = 'BARCODE_LOOKUP',
    OPEN_PRODUCTS = 'OPEN_PRODUCTS',
    GO_UPC = 'GO_UPC',
    NOT_SET = 'NOT_SET',
}

export interface IBarcodeData extends Document {
    _id: Types.ObjectId;
    code: string;
    rowData: string;
    provider: BarcodeDataProvider;
    createdAt: Date;
    updatedAt: Date;
}