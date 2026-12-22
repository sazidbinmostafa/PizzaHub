"use client"
import { redirect } from "next/navigation";

export type Session = {
    user: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        emailVerified: boolean;
        name: string;
        image?: string | null | undefined;
    } & {
        isBlocked: boolean | null | undefined;
        role: "admin" | "customer" | "vendor" | null | undefined;
    } & {};
    session: {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        expiresAt: Date;
        token: string;
        ipAddress?: string | null | undefined;
        userAgent?: string | null | undefined;
    } & {} & {};
} | null


export const getClientToken = async (session: Session) => {
    if (!session || !session.session.token) {
        redirect("/unauthorized")
    }
    const token = session.session.token;
    return token
}

export const authClientFetch = async (session: Session, api: string) => {
    const token = await getClientToken(session);
    console.log(token)
    const response = await fetch(api, {
        headers: {
            authorization: `Bearer ${token}`
        }
    })
    return response
}

export const protectedMutation = async (session: Session, api: string, method: string, data?: unknown) => {
    const token = await getClientToken(session);
    const response = await fetch(api, {
        method,
        headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`
        },
        body: data ? JSON.stringify(data) : null
    })
    return response
}

export const requireClientRole = async (session: Session, role: string) => {
    if (!session || session.user.role !== role || session.user.isBlocked) {
        redirect("/unauthorized")
    }
    return session;
}


