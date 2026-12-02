import { computed, ref } from 'vue'
import { ClientResponseError } from 'pocketbase'
import type { AuthRecord } from 'pocketbase'
import { pb } from './pb'

/** Angemeldeter Benutzer (reaktiv). */
export const user = ref<AuthRecord>(pb.authStore.record)

pb.authStore.onChange((_token, record) => {
  user.value = record
})

export const isLoggedIn = computed(() => user.value !== null && pb.authStore.isValid)

/** Status, bei denen das Login sicher ungültig ist (Token abgelaufen, Benutzer gelöscht). */
const ABMELDEN_BEI = [401, 403, 404]

/**
 * Beim Start: Token verlängern (ein Login gilt ein Jahr ab dem letzten Start).
 * Abgemeldet wird nur, wenn der Server das Login ablehnt – nicht bei fehlendem Netz.
 */
export async function refreshAuth(): Promise<void> {
  if (!pb.authStore.isValid) {
    pb.authStore.clear()
    return
  }
  try {
    await pb.collection('users').authRefresh()
  } catch (err) {
    if (err instanceof ClientResponseError && ABMELDEN_BEI.includes(err.status)) {
      pb.authStore.clear()
    }
  }
}

export function logout(): void {
  pb.authStore.clear()
}

// --- Login per Code (OTP) ---------------------------------------------------

const OTP_KEY = 'otp-anfrage'

export interface OtpAnfrage {
  otpId: string
  email: string
}

/** Schickt einen 6-stelligen Code per E-Mail. */
export async function requestLoginCode(email: string): Promise<void> {
  const res = await pb.collection('users').requestOTP(email)
  sessionStorage.setItem(OTP_KEY, JSON.stringify({ otpId: res.otpId, email }))
}

/** Letzte Code-Anforderung in diesem Browser-Tab (für die Code-Eingabe). */
export function offeneOtpAnfrage(): OtpAnfrage | null {
  try {
    const raw = sessionStorage.getItem(OTP_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function otpAnfrageVerwerfen(): void {
  sessionStorage.removeItem(OTP_KEY)
}

export async function loginWithOtp(otpId: string, code: string): Promise<void> {
  await pb.collection('users').authWithOTP(otpId, code.replace(/\s/g, ''))
  otpAnfrageVerwerfen()
}

export async function loginWithPassword(email: string, passwort: string): Promise<void> {
  await pb.collection('users').authWithPassword(email, passwort)
}
