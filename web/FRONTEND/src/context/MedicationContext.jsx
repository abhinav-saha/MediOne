import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { medicationService } from "../services/medicationService";

const MedicationContext = createContext(null);

export function MedicationProvider({ children }) {
  const [medications, setMedications] = useState(() => medicationService.getMedications());
  const [doseLogs, setDoseLogs] = useState(() => medicationService.getDoseLogs());
  const [profile, setProfile] = useState(() => medicationService.getProfile());

  useEffect(() => medicationService.saveMedications(medications), [medications]);
  useEffect(() => medicationService.saveDoseLogs(doseLogs), [doseLogs]);
  useEffect(() => medicationService.saveProfile(profile), [profile]);

  const addMedication = useCallback((values) => {
    const medication = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: values.name.trim(),
      dosage: values.dosage.trim(),
      instructions: values.instructions.trim(),
      times: [...values.times].sort(),
      stock: values.stock === "" ? null : Math.max(0, Number(values.stock)),
      createdAt: new Date().toISOString(),
    };
    setMedications((current) => [...current, medication]);
    return medication;
  }, []);

  const updateMedication = useCallback((id, values) => {
    setMedications((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              name: values.name.trim(),
              dosage: values.dosage.trim(),
              instructions: values.instructions.trim(),
              times: [...values.times].sort(),
              stock: values.stock === "" ? null : Math.max(0, Number(values.stock)),
            }
          : item,
      ),
    );
  }, []);

  const deleteMedication = useCallback((id) => {
    setMedications((current) => current.filter((item) => item.id !== id));
  }, []);

  const markDoseTaken = useCallback((medicationId, time, date = new Date()) => {
    const dateKey = date.toLocaleDateString("en-CA");
    setDoseLogs((current) => {
      const exists = current.some(
        (log) => log.medicationId === medicationId && log.time === time && log.date === dateKey,
      );
      if (exists) return current;
      return [...current, { id: `${medicationId}-${dateKey}-${time}`, medicationId, time, date: dateKey, takenAt: new Date().toISOString() }];
    });
  }, []);

  const updateProfile = useCallback((values) => {
    setProfile((current) => ({ ...current, ...values }));
  }, []);

  const value = useMemo(
    () => ({ medications, doseLogs, profile, addMedication, updateMedication, deleteMedication, markDoseTaken, updateProfile }),
    [medications, doseLogs, profile, addMedication, updateMedication, deleteMedication, markDoseTaken, updateProfile],
  );

  return <MedicationContext.Provider value={value}>{children}</MedicationContext.Provider>;
}

export function useMedicationContext() {
  const context = useContext(MedicationContext);
  if (!context) throw new Error("useMedicationContext must be used within MedicationProvider");
  return context;
}
