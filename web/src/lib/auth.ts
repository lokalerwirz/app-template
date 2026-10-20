import { computed, ref } from 'vue'
import type { RecordModel } from 'pocketbase'
import { pb } from './pb'

/** Angemeldeter Benutzer (reaktiv). */
export const user = ref<RecordModel | null>(pb.authStore.record)

pb.authStore.onChange((_token, record) => {
  user.value = record
})

export const isLoggedIn = computed(() => user.value !== null && pb.authStore.isValid)

/** Beim Start: Token erneuern bzw. verwerfen, falls abgelaufen oder Benutzer gelöscht. */
export async function refreshAuth(): Promise<void> {
  if (!pb.authStore.isValid) {
    pb.authStore.clear()
    return
  }
  try {
    await pb.collection('users').authRefresh()
  } catch {
    pb.authStore.clear()
  }
}

export function logout(): void {
  pb.authStore.clear()
}

// --- Login per Link/Code (OTP) ---------------------------------------------

const OTP_KEY = 'otp-request'

export async function requestLoginLink(email: string): Promise<void> {
  const res = await pb.collection('users').requestOTP(email)
  sessionStorage.setItem(OTP_KEY, JSON.stringify({ otpId: res.otpId, email }))
}

/** otpId der letzten Anforderung in diesem Browser-Tab (für die Code-Eingabe). */
export function pendingOtp(): { otpId: string; email: string } | null {
  try {
    const raw = sessionStorage.getItem(OTP_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function loginWithOtp(otpId: string, code: string): Promise<void> {
  await pb.collection('users').authWithOTP(otpId, code.trim())
  sessionStorage.removeItem(OTP_KEY)
}
