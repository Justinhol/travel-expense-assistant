// ---------- 消息类型 ----------

export interface TextMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface InteractiveMessage {
  id: string;
  role: 'interactive';
  interactiveType: 'userSelect' | 'userInput';
  data: InteractiveData;
  timestamp: number;
}

export interface ThinkingMessage {
  id: string;
  role: 'thinking';
  content: string;
  timestamp: number;
}

export type Message = TextMessage | InteractiveMessage | ThinkingMessage;

// ---------- 交互数据 ----------

export interface InteractiveData {
  type: 'userSelect' | 'userInput';
  description: string;
  userSelectOptions?: SelectOption[];
  inputForm?: FormField[];
  jsonPayload?: unknown;
}

export interface SelectOption {
  key: string;
  value: string;
}

export interface FormField {
  type: 'input' | 'textarea' | 'select';
  key: string;
  label: string;
  valueType: string;
  required: boolean;
}

// ---------- 行程推荐结构 ----------

export interface TravelRecommendation {
  currentTrip: TripInfo;
  options: TravelOption[];
}

export interface TripInfo {
  index: number;
  total: number;
  type: string;
  description: string;
}

export interface TravelOption {
  key: string;
  type: 'train' | 'flight' | 'hotel';
  trainNo?: string;
  departureTime?: string;
  arriveTime?: string;
  departureStation?: string;
  arriveStation?: string;
  flightNo?: string;
  airline?: string;
  hotelName?: string;
  roomType?: string;
  price: number;
  duration?: string;
  seatType?: string;
  cabinType?: string;
  rating?: number;
  leftTicket?: number;
  leftSeat?: number;
  starLevel?: number;
  hotelLevel?: string;
  address?: string;
  distance?: string;
  hasBreakfast?: boolean;
  stopover?: boolean;
}

// ---------- 下单结果 ----------

export interface OrderItem {
  trainId?: string;
  flightId?: string;
  hotelId?: string;
  orderId: string;
  status: 'success' | 'fail';
  message: string;
  amount?: number;
}

export interface OrderResult {
  orders: OrderItem[];
  allSuccess: boolean;
}

// ---------- 支付信息 ----------

export interface PaymentInfo {
  orders: { orderId: string; amount: number }[];
  totalAmount: number;
  payLink: string;
}

// ---------- 思考步骤 ----------

export interface ThinkingStep {
  id: string;
  content: string;
  timestamp: number;
}

// ---------- 确认信息 ----------

export interface ConfirmTripDay {
  date: string;
  weekday: string;
  items: ConfirmTripItem[];
}

export interface ConfirmTripItem {
  type: 'train' | 'flight' | 'hotel';
  fields: Record<string, string>;
}

// ---------- SSE事件类型 ----------

export interface SSECallbacks {
  onText?: (text: string) => void;
  onInteractive?: (data: InteractiveData) => void;
  onFlowNodeStatus?: (status: string, name: string, nodeId: string) => void;
  onFlowResponses?: (responses: unknown[]) => void;
  onError?: (error: string) => void;
  onDone?: () => void;
}
