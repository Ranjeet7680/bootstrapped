import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import mongoose from 'mongoose';

// Define the Schema inside the route to avoid model compilation errors on hot reload
const ContactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
}, { collection: 'contacts' });

// Prevent overwrite error
const ContactModel = mongoose.models.Contact || mongoose.model('Contact', ContactSchema);

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, message } = body;

        // Validate input
        if (!name || !email || !message) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const mongoose = await dbConnect();

        // If no DB connection (e.g. no ENV var), mock success for demo purposes
        if (!mongoose) {
            console.log('Mocking contact submission:', body);
            return NextResponse.json({ success: true, message: 'Message sent (Mock Mode)' }, { status: 200 });
        }

        await ContactModel.create({
            name,
            email,
            message,
        });

        return NextResponse.json(
            { success: true, message: 'Message sent successfully' },
            { status: 201 }
        );
    } catch (error) {
        console.error('Contact API Error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
