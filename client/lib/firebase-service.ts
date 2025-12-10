import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Query,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";
import { Employee, AttendanceRecord, PayrollRecord, Contract, Advance } from "@shared/api";

// Helper function to convert Firestore document to typed object
function documentToObject<T extends { id: string }>(
  doc: any
): T {
  return {
    ...doc.data(),
    id: doc.id,
  } as T;
}

// EMPLOYEES
export const employeeService = {
  async getAll(): Promise<Employee[]> {
    const q = query(collection(db, "employees"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<Employee>);
  },

  async getById(id: string): Promise<Employee | null> {
    const docRef = doc(db, "employees", id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? documentToObject<Employee>(docSnap) : null;
  },

  async create(data: Omit<Employee, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, "employees"), data);
    return docRef.id;
  },

  async update(id: string, data: Partial<Employee>): Promise<void> {
    await updateDoc(doc(db, "employees", id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "employees", id));
  },

  async getByCin(cin: string): Promise<Employee | null> {
    const q = query(
      collection(db, "employees"),
      where("cinNumber", "==", cin)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.length > 0
      ? documentToObject<Employee>(snapshot.docs[0])
      : null;
  },
};

// ATTENDANCE
export const attendanceService = {
  async getAll(): Promise<AttendanceRecord[]> {
    const q = query(collection(db, "attendance"), orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<AttendanceRecord>);
  },

  async getByEmployeeId(employeeId: string): Promise<AttendanceRecord[]> {
    const q = query(
      collection(db, "attendance"),
      where("employeeId", "==", employeeId),
      orderBy("date", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<AttendanceRecord>);
  },

  async create(data: Omit<AttendanceRecord, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, "attendance"), data);
    return docRef.id;
  },

  async update(id: string, data: Partial<AttendanceRecord>): Promise<void> {
    await updateDoc(doc(db, "attendance", id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "attendance", id));
  },
};

// PAYROLL
export const payrollService = {
  async getAll(): Promise<PayrollRecord[]> {
    const q = query(collection(db, "payroll"), orderBy("periodStart", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<PayrollRecord>);
  },

  async getByEmployeeId(employeeId: string): Promise<PayrollRecord[]> {
    const q = query(
      collection(db, "payroll"),
      where("employeeId", "==", employeeId),
      orderBy("periodStart", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<PayrollRecord>);
  },

  async create(data: Omit<PayrollRecord, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, "payroll"), data);
    return docRef.id;
  },

  async update(id: string, data: Partial<PayrollRecord>): Promise<void> {
    await updateDoc(doc(db, "payroll", id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "payroll", id));
  },
};

// CONTRACTS
export const contractService = {
  async getAll(): Promise<Contract[]> {
    const q = query(collection(db, "contracts"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<Contract>);
  },

  async getByEmployeeId(employeeId: string): Promise<Contract[]> {
    const q = query(
      collection(db, "contracts"),
      where("employeeId", "==", employeeId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<Contract>);
  },

  async create(data: Omit<Contract, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, "contracts"), data);
    return docRef.id;
  },

  async update(id: string, data: Partial<Contract>): Promise<void> {
    await updateDoc(doc(db, "contracts", id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "contracts", id));
  },
};

// ADVANCES
export const advanceService = {
  async getAll(): Promise<Advance[]> {
    const q = query(collection(db, "advances"), orderBy("requestDate", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<Advance>);
  },

  async getByEmployeeId(employeeId: string): Promise<Advance[]> {
    const q = query(
      collection(db, "advances"),
      where("employeeId", "==", employeeId),
      orderBy("requestDate", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(documentToObject<Advance>);
  },

  async create(data: Omit<Advance, "id">): Promise<string> {
    const docRef = await addDoc(collection(db, "advances"), data);
    return docRef.id;
  },

  async update(id: string, data: Partial<Advance>): Promise<void> {
    await updateDoc(doc(db, "advances", id), data);
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, "advances", id));
  },
};
