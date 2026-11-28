import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true, trim: true },
  type: { type: String, enum: ['short-text', 'single-choice'], required: true },
  options: { type: [String], default: [] },
  required: { type: Boolean, default: false }
});

const surveySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  questions: { type: [questionSchema], required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' }
}, { timestamps: true });

export default mongoose.model('Survey', surveySchema);
