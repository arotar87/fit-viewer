declare module 'fit-file-parser' {
  interface FitParserOptions {
    force?: boolean;
    speedUnit?: string;
    lengthUnit?: string;
    mode?: string;
  }
  interface FitRecord {
    timestamp?: Date;
    power?: number;
    heart_rate?: number;
    cadence?: number;
    speed?: number;
    distance?: number;
  }
  interface FitData {
    records?: FitRecord[];
  }
  class FitParser {
    constructor(options?: FitParserOptions);
    parse(content: ArrayBuffer | Buffer, callback: (error: Error | null, data: FitData) => void): void;
  }
  export default FitParser;
}
