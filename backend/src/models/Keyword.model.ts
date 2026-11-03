import mongoose, { Schema, type Model, type Types } from 'mongoose';

export interface IKeyword {
  _id: Types.ObjectId;
  subjectId: Types.ObjectId;
  term: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const keywordSchema = new Schema<IKeyword>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    term: { type: String, required: true, trim: true, lowercase: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

keywordSchema.index({ subjectId: 1, term: 1 }, { unique: true });

export function getKeywordModel(): Model<IKeyword> {
  return (mongoose.models.Keyword as Model<IKeyword>) ?? mongoose.model<IKeyword>('Keyword', keywordSchema);
}

export const KeywordModel = getKeywordModel();
