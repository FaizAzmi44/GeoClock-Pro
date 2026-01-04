
export enum LogType {
  CLOCK_IN = 'CLOCK_IN',
  CLOCK_OUT = 'CLOCK_OUT'
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface AttendanceLog {
  id: string;
  type: LogType;
  timestamp: number;
  location: GeoLocation;
  photoBase64: string;
  note?: string;
  aiDescription?: string;
}

export interface AppState {
  currentStatus: LogType | null;
  logs: AttendanceLog[];
  isLocationLoading: boolean;
  error: string | null;
}
