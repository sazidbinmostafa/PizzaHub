import { Card, CardContent } from '@/components/ui/card';
import { AlertCircleIcon, ArrowLeft} from 'lucide-react';
import Link from 'next/link';
import React from 'react'

function AccessRestricted() {
    return (
        <div className="flex min-h-[70vh] items-center justify-center px-4">
            <Card className="w-full max-w-md border-border/60">
                <CardContent className="flex flex-col items-center p-8 text-center">
                    <AlertCircleIcon className="mb-4 size-10 text-destructive" />

                    <h2 className="text-xl font-bold">
                        Access Restricted
                    </h2>

                    <Link
                        href="/"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-8 text-sm font-semibold text-white transition-colors hover:bg-primary mt-3"
                    >
                        <ArrowLeft className="size-4" />
                        Go Back Home
                    </Link>
                </CardContent>
            </Card>
        </div>
    )
}

export default AccessRestricted