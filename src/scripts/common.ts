import jimothy from '../assets/jimothy.png';

const isDevelopment = import.meta.env.DEV;
const testApiString: string = "https://api.test.kiwiandoesthings.place:7164/";
export const apiString = isDevelopment ? testApiString : (window.location.hostname.includes(".test.") ? testApiString : "https://api.kiwiandoesthings.place/");

const serverErrorMessage = "Server is down currently. Please try again later.";
const netErrorMessage = "Encountered a network error. Please try again.";
export default async function api(astroResponse: { headers: Headers} | undefined, section: string, route: string, body: any, method: string, request?: Request | null, customHeaders?: HeadersInit): Promise<ApiResponse<any>> {
    if (typeof window === "undefined" && import.meta.env.DEV) {
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
    }
	
	let url = apiString + section + "/" + route;
	try {
        const isFormData = body instanceof FormData;
        const cookieHeader = request ? request.headers.get("cookie") || "" : "";

        let fetchOptions: RequestInit = {
            method: method.toUpperCase(),
            credentials: "include" as RequestCredentials,
            headers: {
                ...(cookieHeader ? { "Cookie": cookieHeader } : {}),
                ...customHeaders
            }
        };

        if (method.toUpperCase() === "GET") {
            let cleanEntries: [string, string][] = [];

            if (body instanceof FormData) {
                for (const [key, value] of body.entries()) {
                    if (value !== null && value !== undefined && value !== "") {
                        cleanEntries.push([key, String(value)]);
                    }
                }
            } else if (body && Object.keys(body).length > 0) {
                cleanEntries = Object.entries(body).filter(([_, value]) => value !== null && value !== undefined && value !== "").map(([key, value]) => [key, String(value)]);
            }

            if (cleanEntries.length > 0) {
                let params = new URLSearchParams(cleanEntries);
                url += "?" + params.toString();
            }
        } else if (body !== null && body !== undefined) {
            if (isFormData) {
                fetchOptions.body = body;
            } else {
                (fetchOptions.headers as Record<string, string>)["Content-Type"] = "application/json";
                fetchOptions.body = JSON.stringify(body);
            }
        }

        const response = await fetch(url, fetchOptions);
		if (astroResponse != undefined) {
			const cookies = response.headers.getSetCookie();
    		for (const cookie of cookies) {
    	    	astroResponse.headers.append("set-cookie", cookie);
    		}
		}

        if (response.status == 500) {
            return new ApiResponse<string>(true, 500, serverErrorMessage);
        } else if (!response.ok) {
            const unknownErrorMessage = await response.text();
			if (unknownErrorMessage.length > 0) {
				log("Unknwon error: " + unknownErrorMessage);
			}
            return new ApiResponse<string>(true, response.status, "Error " + response.status + ": " + unknownErrorMessage);
        }

        let data = null;
        const contentType = response.headers.get("content-type");
        const text = await response.text();

        if (text && contentType && contentType.includes("application/json")) {
            data = JSON.parse(text);
        } else if (text) {
            data = text;
        }

		const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
            responseHeaders[key] = value;
        });

        return new ApiResponse<any>(!response.ok, response.status, data, responseHeaders);
    } catch (error) {
        log(netErrorMessage);
		log("Error at: " + url);
        log(error instanceof Error ? error.message : String(error));
        return new ApiResponse<string>(true, -1, netErrorMessage);
    }
}

class ApiResponse<T> {
	error: boolean;
	status: number;
	data: T;
	headers: Record<string, string> | undefined;

	constructor(error: boolean, status: number, data: T, headers: Record<string, string> | undefined = undefined) {
		this.error = error;
		this.status = status;
		this.data = data;
		this.headers = headers;
	}
}

export function isNullOrWhitespace(str: string | null | undefined): boolean {
    return !str || str.trim().length === 0;
}

export function usableProfilePicture(returnedUrl: string | undefined): any {
	return returnedUrl == undefined ? jimothy.src : (isNullOrWhitespace(returnedUrl) ? jimothy.src : returnedUrl);
}

export function localDate(datetime: string): string {
	return new Date(datetime + "Z").toLocaleDateString(undefined);
}

export function localDatetime(datetime: string): string {
	return new Date(datetime + "Z").toLocaleString(undefined);
}

function log(message: string) {
	console.log("FruitBowl>> " + message);
}
