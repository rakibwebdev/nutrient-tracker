// app/login/page.tsx
"use client";

import { useState, FormEvent, useEffect, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

// 1. Extract the inner component that reads search parameters
function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (searchParams.get("registered") === "true") {
            setSuccessMsg("Account created successfully! Please sign in.");
        }
    }, [searchParams]);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                throw new Error("Invalid email or password.");
            }

            router.push("/");
            router.refresh();
        } catch (err: unknown) {
            const msg =
                err instanceof Error ? err.message : "Failed to sign in.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 border border-gray-100 dark:border-gray-700'>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white mb-2'>
                Welcome Back
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400 mb-6'>
                Sign in to access your Ration AI nutrition tracker.
            </p>

            {successMsg && (
                <div className='p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-lg border border-green-200'>
                    {successMsg}
                </div>
            )}

            {error && (
                <div className='p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-200'>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className='space-y-4'>
                <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Email Address
                    </label>
                    <input
                        type='email'
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder='user@example.com'
                        className='w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-gray-700 dark:text-white'
                    />
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
                        Password
                    </label>
                    <input
                        type='password'
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder='••••••••'
                        className='w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-gray-700 dark:text-white'
                    />
                </div>

                <button
                    type='submit'
                    disabled={loading}
                    className='w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition-colors mt-2'
                >
                    {loading ? "Signing In..." : "Sign In"}
                </button>
            </form>

            <p className='mt-6 text-center text-sm text-gray-600 dark:text-gray-400'>
                Don't have an account?{" "}
                <Link
                    href='/register'
                    className='text-amber-600 hover:underline font-medium'
                >
                    Sign Up
                </Link>
            </p>
        </div>
    );
}

// 2. Wrap the child component with Suspense in the main exported page
export default function LoginPage() {
    return (
        <main className='min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4'>
            <Suspense
                fallback={
                    <div className='text-gray-500'>Loading sign in form...</div>
                }
            >
                <LoginForm />
            </Suspense>
        </main>
    );
}
