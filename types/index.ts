export type Language =
  | "hindi"
  | "english"
  | "bengali"
  | "gujarati"
  | "kannada"
  | "malayalam"
  | "marathi"
  | "odia"
  | "punjabi"
  | "tamil"
  | "telugu";

export interface UserProfile {
  id: string;
  email?: string;
  phone?: string;
  name?: string;
  avatar_url?: string;
  role?: "patient" | "pharmacist" | "admin";
  explanation_count: number;
  created_at: string;
}

export interface Explanation {
  id: string;
  user_id?: string;
  medicine_name: string;
  language: string;
  explanation_text: string;
  generic_name?: string | null;
  created_at: string;
}

export interface ExplainRequest {
  medicine_name: string;
  language: Language;
  image_base64?: string;
  image_media_type?: string;
}

export interface ExplainResponse {
  explanation: string;
  medicine_name: string;
  usage_count: number;
}

export interface CallbackRequestItem {
  id: string;
  patient_id: string;
  patient_phone: string | null;
  medicine_name: string;
  language: string;
  explanation: string | null;
  notes?: string | null;
  status: "pending" | "accepted" | "completed" | "cancelled";
  pharmacist_id: string | null;
  created_at: string;
  accepted_at: string | null;
  called_at: string | null;
}

export interface PharmacistChatMessage {
  id: string;
  callback_request_id: string;
  sender_id: string;
  sender_role: "patient" | "pharmacist";
  message: string;
  created_at: string;
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  hindi: "हिंदी",
  english: "English",
  bengali: "বাংলা",
  gujarati: "ગુજરાતી",
  kannada: "ಕನ್ನಡ",
  malayalam: "മലയാളം",
  marathi: "मराठी",
  odia: "ଓଡ଼ିଆ",
  punjabi: "ਪੰਜਾਬੀ",
  tamil: "தமிழ்",
  telugu: "తెలుగు",
};

export const LANGUAGE_ENGLISH_NAMES: Record<Language, string> = {
  hindi: "Hindi",
  english: "English",
  bengali: "Bengali",
  gujarati: "Gujarati",
  kannada: "Kannada",
  malayalam: "Malayalam",
  marathi: "Marathi",
  odia: "Odia",
  punjabi: "Punjabi",
  tamil: "Tamil",
  telugu: "Telugu",
};
