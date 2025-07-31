export type AndroidPlatformType =
  | 'google_play'
  | 'horizon'
  | 'amazon';

export interface ExpoIapModuleType {
  // Constants
  ERROR_CODES: Record<string, string>;
  ANDROID_PLATFORM_TYPE?: AndroidPlatformType;
  
  // Connection methods
  initConnection(): Promise<boolean>;
  endConnection(): Promise<boolean>;
  
  // Product methods - platform specific but always defined
  getItems(skus: string[]): Promise<any[]>; // iOS only
  getItemsByType(type: string, skus: string[]): Promise<any[]>; // Android only
  getAvailableItems(alsoPublishToEventListener: boolean, onlyIncludeActiveItems: boolean): Promise<any[]>; // iOS only
  getAvailableItemsByType(type: string): Promise<any[]>; // Android only
  
  // Purchase methods
  buyProduct(
    sku: string,
    andDangerouslyFinishTransactionAutomaticallyIOS: boolean,
    appAccountToken?: string,
    quantity?: number,
    offer?: any
  ): Promise<any>; // iOS only
  buyItemByType(params: any): Promise<any>; // Android only
  
  // Transaction methods
  finishTransaction(transactionId: string): Promise<boolean | void>; // iOS returns boolean, Android returns void
  consumeProduct(token: string): Promise<any>; // Android only
  acknowledgePurchase(token: string): Promise<any>; // Android only
  
  // Platform specific
  getStorefront(): Promise<string | null>; // iOS and Android
  getAppTransaction?(): Promise<any>; // iOS 16+ only
  getPromotedProduct?(): Promise<any>; // iOS only
  buyPromotedProduct?(): Promise<void>; // iOS only
  
  // iOS specific transaction methods
  isEligibleForIntroOffer(groupID: string): Promise<boolean>;
  subscriptionStatus(sku: string): Promise<any[]>;
  currentEntitlement(sku: string): Promise<any>;
  latestTransaction(sku: string): Promise<any>;
  getPendingTransactions(): Promise<any[]>;
  sync(): Promise<boolean>;
  presentCodeRedemptionSheet(): Promise<boolean>;
  showManageSubscriptions(): Promise<boolean>;
  clearTransaction(): Promise<void>;
  beginRefundRequest(sku: string): Promise<string | null>;
  disable(): boolean;
  getReceiptData(): Promise<string | null>;
  isTransactionVerified(sku: string): Promise<boolean>;
  getTransactionJws(sku: string): Promise<string | null>;
  validateReceiptIOS(sku: string): Promise<any>;
  
  // Android specific
  getPackageName?(): string;
  
  // Platform detection (if implemented)
  getPlatformInfo?(): Promise<any>;
  
  // Expo modules core compatibility
  setValueAsync(value: string): Promise<void>;
  
  // EventEmitter methods
  addListener(eventType: string, listener: (...args: any[]) => any): any;
  removeListener(eventType: string, listener: (...args: any[]) => any): void;
  emit(eventType: string, ...args: any[]): void;
}