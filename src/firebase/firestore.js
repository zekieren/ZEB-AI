import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'
import { db } from './config'

// ─── Generic helpers ────────────────────────────────────────────────────────

function userCol(uid, col) {
  return collection(db, 'users', uid, col)
}

function userDoc(uid, col, id) {
  return doc(db, 'users', uid, col, id)
}

// ─── Notes ──────────────────────────────────────────────────────────────────

export async function getNotes(uid) {
  const q = query(userCol(uid, 'notes'), orderBy('updatedAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addNote(uid, data) {
  return addDoc(userCol(uid, 'notes'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateNote(uid, id, data) {
  return updateDoc(userDoc(uid, 'notes', id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteNote(uid, id) {
  return deleteDoc(userDoc(uid, 'notes', id))
}

// ─── Transactions ────────────────────────────────────────────────────────────

export async function getTransactions(uid) {
  const q = query(userCol(uid, 'transactions'), orderBy('date', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addTransaction(uid, data) {
  return addDoc(userCol(uid, 'transactions'), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateTransaction(uid, id, data) {
  return updateDoc(userDoc(uid, 'transactions', id), data)
}

export async function deleteTransaction(uid, id) {
  return deleteDoc(userDoc(uid, 'transactions', id))
}

// ─── Credit Cards ────────────────────────────────────────────────────────────

export async function getCreditCards(uid) {
  const snap = await getDocs(userCol(uid, 'creditCards'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addCreditCard(uid, data) {
  return addDoc(userCol(uid, 'creditCards'), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateCreditCard(uid, id, data) {
  return updateDoc(userDoc(uid, 'creditCards', id), data)
}

export async function deleteCreditCard(uid, id) {
  return deleteDoc(userDoc(uid, 'creditCards', id))
}

// ─── Bills ───────────────────────────────────────────────────────────────────

export async function getBills(uid) {
  const snap = await getDocs(userCol(uid, 'bills'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addBill(uid, data) {
  return addDoc(userCol(uid, 'bills'), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateBill(uid, id, data) {
  return updateDoc(userDoc(uid, 'bills', id), data)
}

export async function deleteBill(uid, id) {
  return deleteDoc(userDoc(uid, 'bills', id))
}

// ─── Business Ideas ──────────────────────────────────────────────────────────

export async function getBusinessIdeas(uid) {
  const q = query(userCol(uid, 'businessIdeas'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addBusinessIdea(uid, data) {
  return addDoc(userCol(uid, 'businessIdeas'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateBusinessIdea(uid, id, data) {
  return updateDoc(userDoc(uid, 'businessIdeas', id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteBusinessIdea(uid, id) {
  return deleteDoc(userDoc(uid, 'businessIdeas', id))
}

// ─── Daily Plans ─────────────────────────────────────────────────────────────

export async function getDailyPlan(uid, date) {
  const ref = userDoc(uid, 'dailyPlans', date)
  const snap = await getDoc(ref)
  if (snap.exists()) return { id: snap.id, ...snap.data() }
  return null
}

export async function getDailyPlans(uid) {
  const q = query(userCol(uid, 'dailyPlans'), orderBy('date', 'desc'), limit(30))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function saveDailyPlan(uid, date, data) {
  const ref = userDoc(uid, 'dailyPlans', date)
  return setDoc(ref, {
    ...data,
    date,
    updatedAt: serverTimestamp(),
  }, { merge: true })
}

// ─── Brands ──────────────────────────────────────────────────────────────────

export async function getBrands(uid) {
  const snap = await getDocs(userCol(uid, 'brands'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addBrand(uid, data) {
  return addDoc(userCol(uid, 'brands'), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateBrand(uid, id, data) {
  return updateDoc(userDoc(uid, 'brands', id), data)
}

export async function deleteBrand(uid, id) {
  return deleteDoc(userDoc(uid, 'brands', id))
}

// ─── Brand Logs ───────────────────────────────────────────────────────────────

export async function getBrandLogs(uid) {
  const q = query(userCol(uid, 'brandLogs'), orderBy('date', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function getBrandLogsForDate(uid, date) {
  const q = query(userCol(uid, 'brandLogs'), where('date', '==', date))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function addBrandLog(uid, data) {
  return addDoc(userCol(uid, 'brandLogs'), {
    ...data,
    createdAt: serverTimestamp(),
  })
}

export async function updateBrandLog(uid, id, data) {
  return updateDoc(userDoc(uid, 'brandLogs', id), data)
}

export async function deleteBrandLog(uid, id) {
  return deleteDoc(userDoc(uid, 'brandLogs', id))
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export async function getSettings(uid) {
  const ref = doc(db, 'users', uid, 'settings', 'main')
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data()
  return {}
}

export async function saveSettings(uid, data) {
  const ref = doc(db, 'users', uid, 'settings', 'main')
  return setDoc(ref, data, { merge: true })
}

// ─── User profile ──────────────────────────────────────────────────────────

export async function getUserProfile(uid) {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data()
  return null
}

export async function saveUserProfile(uid, data) {
  const ref = doc(db, 'users', uid)
  return setDoc(ref, data, { merge: true })
}
