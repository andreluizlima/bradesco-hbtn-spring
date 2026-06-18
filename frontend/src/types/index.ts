export type MaterialType = 'PLA'|'ABS'|'PETG'|'TPU'|'NYLON'|'OUTRO';
export type ProductStatus = 'stock'|'made_to_order';
export type TxType = 'income'|'expense';

export interface Filament { id:number; brand?:string; materialType:MaterialType; color:string; colorHex?:string; quantityKg:number; unitCostPerKg:number; createdAt:string; }
export interface Model3D { id:number; name:string; description?:string; thumbnailUrl?:string; tags:string[]; files:ModelFile[]; createdAt:string; }
export interface ModelFile { id:number; modelId:number; fileType:string; filePathOrUrl:string; }
export interface SlicerConfig { layerHeightMm:number; nozzleTempC:number; bedTempC:number; speedMms:number; infillPercent:number; support:string; adhesion:string; }
export interface PrintProfile { id:number; name:string; modelId?:number; model?:Model3D; filamentId?:number; filament?:Filament; slicerConfig:SlicerConfig; estimatedTimeHours:number; createdAt:string; }
export interface Product { id:number; name:string; description?:string; status:ProductStatus; printProfileId?:number; printProfile?:PrintProfile; quantityAvailable:number; price:number; createdAt:string; }
export interface FinancialTransaction { id:number; type:TxType; amount:number; category:string; description?:string; date:string; relatedProductId?:number; createdAt:string; }
export interface CostCalculation { id:number; filamentUsedKg:number; unitCostPerKg:number; electricityRateKwh:number; printerPowerKw:number; printTimeHours:number; markupPercentage:number; salePrice?:number; filamentCost:number; electricityCost:number; baseCost:number; suggestedPrice:number; profitMargin:number; calculatedAt:string; }
