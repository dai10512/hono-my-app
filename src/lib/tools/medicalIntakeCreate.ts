import type { Context } from 'hono';
import type { Env } from '../../types';
import { getSupabase, getUserId } from '../supabase';
import { SupabaseTable } from '../constants';

export const createMedicalIntake = async (
  c: Context<Env>,
  chiefComplaint: string,
  presentIllness: string,
  pastMedicalHistory?: string,
  medications?: string,
  allergies?: string,
) => {
  const supabase = getSupabase(c);
  // patient_idはクライアント/AIに指定させず、ログイン中のアカウントから取得する
  // (memo.tsのuser_idと同じ考え方)
  const patientId = getUserId(c);

  return supabase
    .from(SupabaseTable.medicalIntakes)
    .insert({
      patient_id: patientId,
      chief_complaint: chiefComplaint,
      present_illness: presentIllness,
      past_medical_history: pastMedicalHistory,
      medications,
      allergies,
    })
    .select(
      'id, patient_id, chief_complaint, present_illness, past_medical_history, medications, allergies, created_at',
    )
    .single();
};
