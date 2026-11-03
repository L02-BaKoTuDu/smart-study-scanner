import mongoose, { Schema, type Model, type Types } from 'mongoose';

export interface ISubject {
  _id: Types.ObjectId;
  name: string;
  code: string;
  color: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    color: { type: String, default: '#1A56DB' },
    description: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
);

/** Tạo model an toàn khi test nạp lại module nhiều lần. */
export function getSubjectModel(): Model<ISubject> {
  return (mongoose.models.Subject as Model<ISubject>) ?? mongoose.model<ISubject>('Subject', subjectSchema);
}

export const SubjectModel = getSubjectModel();
