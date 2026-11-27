import mongoose from "mongoose";

const loanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "EUser",
        required: true,
    },
    person: {
        type: String,
        required: true,
        trim: true,
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01,
    },
    date: {
        type: Date,
        required: true,
    },
    expectedReturnDate: {
        type: Date,
        required: true,
    },
    purpose: {
        type: String,
        default: "",
    },
    notes: {
        type: String,
        default: "",
    },
    repaidAmount: {
        type: Number,
        default: 0,
        min: 0,
    },
});

export default mongoose.model("Loan", loanSchema);
