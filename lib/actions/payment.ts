const BASE_URL = process.env.NEXT_PUBLIC_API_URL

export const checkOutVerify = async (sessionId: string) =>{
    const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
        method: "POST",
        headers: {
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({sessionId})
    })
    return response.json();
}

export const updateVendorMembership = async (vendorId: string) =>{
    const response = await fetch(`${BASE_URL}/vendor/premium`, {
        method: "PATCH",
        headers: {
            "Content-Type" : "application/json"
        },
        body: JSON.stringify({vendorId})
    })
    return response.json()
}