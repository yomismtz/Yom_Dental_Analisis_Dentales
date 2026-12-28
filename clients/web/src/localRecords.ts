export type StudyModule = "photo" | "cephalometry" | "panoramic" | "models" | "age";

export interface LocalPatientRecord {
  id: string;
  name: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalStudyRecord {
  id: string;
  patientId: string;
  module: StudyModule;
  title: string;
  status: "En proceso" | "Completo";
  createdAt: string;
  updatedAt: string;
  payload: unknown;
}

const DATABASE_NAME = "yom-dental-local-records";
const DATABASE_VERSION = 1;
const PATIENTS_STORE = "patients";
const STUDIES_STORE = "studies";

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `yd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Este navegador no permite almacenamiento local persistente."));
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(PATIENTS_STORE)) {
        const patients = database.createObjectStore(PATIENTS_STORE, { keyPath: "id" });
        patients.createIndex("updatedAt", "updatedAt");
      }
      if (!database.objectStoreNames.contains(STUDIES_STORE)) {
        const studies = database.createObjectStore(STUDIES_STORE, { keyPath: "id" });
        studies.createIndex("patientId", "patientId", { unique: false });
        studies.createIndex("updatedAt", "updatedAt");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("No fue posible abrir el almacenamiento local."));
    request.onblocked = () => reject(new Error("Cierra otras pestañas de Yom Dental para actualizar el almacenamiento local."));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("No fue posible completar la operación local."));
  });
}

export async function listPatients(): Promise<LocalPatientRecord[]> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(PATIENTS_STORE, "readonly");
    const records = await requestResult(transaction.objectStore(PATIENTS_STORE).getAll() as IDBRequest<LocalPatientRecord[]>);
    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } finally {
    database.close();
  }
}

export async function createPatient(name: string, notes = ""): Promise<LocalPatientRecord> {
  const database = await openDatabase();
  const now = new Date().toISOString();
  const patient: LocalPatientRecord = { id: makeId(), name: name.trim(), notes: notes.trim(), createdAt: now, updatedAt: now };
  try {
    const transaction = database.transaction(PATIENTS_STORE, "readwrite");
    await requestResult(transaction.objectStore(PATIENTS_STORE).add(patient));
    return patient;
  } finally {
    database.close();
  }
}

export async function updatePatient(patient: LocalPatientRecord): Promise<LocalPatientRecord> {
  const database = await openDatabase();
  const updated = { ...patient, name: patient.name.trim(), notes: patient.notes.trim(), updatedAt: new Date().toISOString() };
  try {
    const transaction = database.transaction(PATIENTS_STORE, "readwrite");
    await requestResult(transaction.objectStore(PATIENTS_STORE).put(updated));
    return updated;
  } finally {
    database.close();
  }
}

export async function listPatientStudies(patientId: string): Promise<LocalStudyRecord[]> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STUDIES_STORE, "readonly");
    const index = transaction.objectStore(STUDIES_STORE).index("patientId");
    const records = await requestResult(index.getAll(patientId) as IDBRequest<LocalStudyRecord[]>);
    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } finally {
    database.close();
  }
}

export async function saveStudy(input: Omit<LocalStudyRecord, "id" | "createdAt" | "updatedAt"> & { id?: string }): Promise<LocalStudyRecord> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction([PATIENTS_STORE, STUDIES_STORE], "readwrite");
    const patients = transaction.objectStore(PATIENTS_STORE);
    const studies = transaction.objectStore(STUDIES_STORE);
    const existing = input.id ? await requestResult(studies.get(input.id) as IDBRequest<LocalStudyRecord | undefined>) : undefined;
    const now = new Date().toISOString();
    const record: LocalStudyRecord = {
      id: existing?.id ?? makeId(),
      patientId: input.patientId,
      module: input.module,
      title: input.title,
      status: input.status,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      payload: input.payload,
    };
    await requestResult(studies.put(record));
    const patient = await requestResult(patients.get(input.patientId) as IDBRequest<LocalPatientRecord | undefined>);
    if (patient) await requestResult(patients.put({ ...patient, updatedAt: now }));
    return record;
  } finally {
    database.close();
  }
}

export async function getStudy(studyId: string): Promise<LocalStudyRecord | null> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STUDIES_STORE, "readonly");
    return (await requestResult(transaction.objectStore(STUDIES_STORE).get(studyId) as IDBRequest<LocalStudyRecord | undefined>)) ?? null;
  } finally {
    database.close();
  }
}

export async function deletePatient(patientId: string): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction([PATIENTS_STORE, STUDIES_STORE], "readwrite");
    transaction.objectStore(PATIENTS_STORE).delete(patientId);
    const studies = transaction.objectStore(STUDIES_STORE);
    const index = studies.index("patientId");
    const keys = await requestResult(index.getAllKeys(patientId));
    for (const key of keys) studies.delete(key);
  } finally {
    database.close();
  }
}

export async function deleteStudy(studyId: string): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STUDIES_STORE, "readwrite");
    transaction.objectStore(STUDIES_STORE).delete(studyId);
  } finally {
    database.close();
  }
}
