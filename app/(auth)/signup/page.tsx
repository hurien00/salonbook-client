'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn, signUp } from '@/lib/auth-client';
import { uploadImageFile } from '@/lib/api';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Scissors,
  UserPlus,
  Upload,
  X,
  Image as ImageIcon,
} from 'lucide-react';

export type SignUpFormData = {
  name: string;
  email: string;
  phone: string;
  password: string;
  image?: string;
};

type SignUpFields = Omit<SignUpFormData, 'image'> & {
  confirmPassword: string;
  acceptedTerms: boolean;
};

const initialForm: SignUpFields = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const inputClass =
  'w-full rounded-xl border border-stone-300 bg-[#eaf0fb] py-3 pl-11 pr-4 text-sm text-stone-800 placeholder-stone-400 transition-shadow focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30';

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [form, setForm] = useState<SignUpFields>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SignUpFields, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageOption, setImageOption] = useState<'file' | 'url'>('file');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError(null);
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setServerError('Please select a valid image file.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setServerError('Image size must be 5MB or less.');
      return;
    }

    setServerError(null);
    setImageOption('file');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const displayPreview = imageOption === 'file' ? previewUrl : imageUrl.trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const nextErrors: Partial<Record<keyof SignUpFields, string>> = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    }

    if (form.password.length < 6) {
      nextErrors.password = 'Use at least 6 characters.';
    } else if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password)) {
      nextErrors.password = 'Include one uppercase and one lowercase letter.';
    }

    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!form.acceptedTerms) {
      nextErrors.acceptedTerms = 'Please accept the terms to continue.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);

    try {
      let finalImageUrl: string | undefined;

      if (imageOption === 'url') {
        const trimmedUrl = imageUrl.trim();
        if (trimmedUrl) {
          if (!/^https?:\/\//i.test(trimmedUrl)) {
            setServerError('Image URL must start with http:// or https://.');
            return;
          }
          finalImageUrl = trimmedUrl;
        }
      } else if (imageFile) {
        try {
          finalImageUrl = await uploadImageFile(imageFile);
        } catch (uploadError) {
          const uploadMessage =
            uploadError instanceof Error
              ? `Photo upload failed: ${uploadError.message}`
              : 'Photo upload failed. Please try again.';
          setServerError(uploadMessage);
          toast.error(uploadMessage);
          return;
        }
      }

      const { error } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || undefined,
        image: finalImageUrl,
      });

      if (error) {
        const message = error.message ?? 'Could not create your account. Please try again.';
        setServerError(message);
        toast.error(message);
        return;
      }

      // Account created: the dashboard resolves the correct role for the user.
      toast.success('Account created successfully! Welcome to SalonBook.');
      router.push('/dashboard');
      router.refresh();
    } catch {
      setServerError('Something went wrong. Please try again.');
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setServerError(null);

    try {
      const { error } = await signIn.social({ provider: 'google', callbackURL: '/dashboard' });

      if (error) {
        const message = error.message ?? 'Google sign-up is unavailable right now.';
        setServerError(message);
        toast.error(message);
      }
    } catch {
      setServerError('Google sign-up is unavailable right now.');
      toast.error('Google sign-up is unavailable right now.');
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f8] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg">
        {/* Logo + Heading */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#422719] shadow-md shadow-[#422719]/20">
              <Scissors className="h-6 w-6 text-amber-300" strokeWidth={1.75} />
            </div>
            <span className="font-serif text-3xl font-bold tracking-tight text-[#422719]">
              Salon<span className="text-[#c56117]">Book</span>
            </span>
          </Link>

          <h1 className="mt-6 font-serif text-3xl font-bold tracking-tight text-stone-900">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Already have an account?{' '}
            <Link href="/signin" className="font-semibold text-[#c56117] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {/* Card */}
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white px-6 py-8 shadow-sm sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {/* Profile photo */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300 bg-[#eaf0fb]">
                  {displayPreview ? (
                    <img
                      src={displayPreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-10 w-10 text-stone-400" />
                  )}
                </div>
                {displayPreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Remove profile photo"
                    className="absolute -right-1 -top-1 rounded-full bg-white p-1 text-stone-500 shadow ring-1 ring-stone-200 transition-colors hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setImageOption('file')}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-colors ${
                    imageOption === 'file'
                      ? 'border-amber-700 text-amber-800'
                      : 'border-transparent text-stone-400 hover:text-stone-600'
                  }`}
                >
                  Upload File (ImgBB)
                </button>
                <button
                  type="button"
                  onClick={() => setImageOption('url')}
                  className={`text-xs font-semibold pb-1 border-b-2 transition-colors ${
                    imageOption === 'url'
                      ? 'border-amber-700 text-amber-800'
                      : 'border-transparent text-stone-400 hover:text-stone-600'
                  }`}
                >
                  Image URL
                </button>
              </div>

              {imageOption === 'file' ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {previewUrl ? 'Change photo' : 'Upload photo'}
                  </button>
                  <span className="text-[11px] text-stone-400">
                    Optional · JPG, PNG, WEBP or GIF · max 5MB
                  </span>
                </div>
              ) : (
                <div className="relative w-full">
                  <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setServerError(null);
                    }}
                    placeholder="https://example.com/avatar.jpg"
                    className={inputClass}
                  />
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageSelect}
                className="sr-only"
              />
            </div>

            {/* Full Name */}
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Emily Davis"
                  className={inputClass}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Phone Number{' '}
                <span className="font-normal normal-case tracking-normal text-stone-400">(Optional)</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 019-2834"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-300 bg-[#eaf0fb] py-3 pl-11 pr-11 text-sm text-stone-800 placeholder-stone-400 transition-shadow focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 transition-colors hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-rose-600">{errors.password}</p>
              ) : (
                <p className="mt-1 text-[11px] text-stone-400">
                  At least 6 characters, one uppercase and one lowercase letter.
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Terms */}
            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-600">
                <input
                  type="checkbox"
                  name="acceptedTerms"
                  checked={form.acceptedTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#422719] focus:ring-amber-500"
                />
                <span>
                  I agree to the{' '}
                  <span className="font-medium text-[#c56117] hover:underline">Terms of Service</span> and{' '}
                  <span className="font-medium text-[#c56117] hover:underline">Privacy Policy</span>.
                </span>
              </label>
              {errors.acceptedTerms && <p className="mt-1 text-xs text-rose-600">{errors.acceptedTerms}</p>}
            </div>

            {serverError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#422719] py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#331d12] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 font-medium text-stone-400">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <GoogleIcon />
              <span>Google</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}