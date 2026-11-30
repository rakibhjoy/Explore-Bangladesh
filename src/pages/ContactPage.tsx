import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  useDocumentTitle('Contact Explore Bangladesh');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = () => {
    setSubmitted(true);
    reset();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Contact &amp; Community Submissions
        </h1>
        <p className="text-charcoal/70 mt-2">
          Suggest a hidden destination, report a data correction, or partner with Explore Bangladesh.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-forest-700 text-white p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">Get in Touch</h2>
          <p className="text-xs text-white/80 leading-relaxed">
            Have verified coordinates, historical notes, or photography for any of Bangladesh's 64 districts? Send us a message.
          </p>
          <div className="space-y-2 text-xs text-white/90 pt-2">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-warmOrange" /> Dhaka, Bangladesh
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-warmOrange" /> hello@explorebangladesh.demo
            </p>
          </div>
        </div>

        <div className="md:col-span-2 rounded-3xl bg-white border border-forest-100 p-6 shadow-soft">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-forest-500 mx-auto" />
              <h3 className="font-display font-bold text-xl text-forest-700">Message Received!</h3>
              <p className="text-sm text-charcoal/70">
                Thank you for contributing to Explore Bangladesh. (Demo mode — connect Supabase/Firebase to persist submissions.)
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-xl bg-forest-700 text-white px-5 py-2 text-sm font-semibold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-forest-700 mb-1">Full Name</label>
                  <input
                    {...register('name')}
                    className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-forest-500"
                    placeholder="Your name"
                  />
                  {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-forest-700 mb-1">Email</label>
                  <input
                    {...register('email')}
                    type="email"
                    className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-forest-500"
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-700 mb-1">Subject</label>
                <input
                  {...register('subject')}
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-forest-500"
                  placeholder="Destination suggestion or feedback"
                />
                {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-700 mb-1">Message</label>
                <textarea
                  {...register('message')}
                  rows={4}
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-forest-500"
                  placeholder="Share details..."
                />
                {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>}
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold px-6 py-3 text-sm transition"
              >
                <Send className="h-4 w-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

