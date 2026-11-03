import mongoose, { Schema, type Model, type Types } from 'mongoose';

export interface ISlide {
  _id: Types.ObjectId;
  subjectId: Types.ObjectId | null;
  title: string;
  lecture?: string;
  imageUrl?: string;
  /** Văn bản OCR trích xuất từ ảnh — nguồn dữ liệu cho full-text search. */
  ocrText: string;
  keywords: string[];
  /** Bounding box của từ khoá khớp, định dạng "[x, y, w, h]". */
  bbox?: string;
  confidence?: number;
  capturedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const slideSchema = new Schema<ISlide>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', default: null, index: true },
    title: { type: String, required: true, trim: true },
    lecture: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    ocrText: { type: String, default: '' },
    keywords: { type: [String], default: [] },
    bbox: { type: String, default: '' },
    confidence: { type: Number, default: 0, min: 0, max: 100 },
    capturedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true, versionKey: false },
);

slideSchema.index({ title: 'text', ocrText: 'text', keywords: 'text' });

export function getSlideModel(): Model<ISlide> {
  return (mongoose.models.Slide as Model<ISlide>) ?? mongoose.model<ISlide>('Slide', slideSchema);
}

export const SlideModel = getSlideModel();
