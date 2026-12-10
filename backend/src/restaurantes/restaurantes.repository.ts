import { supabase } from "../db.js";

export async function getAll() {
  const { data: restaurantes, error } = await supabase
    .from("restaurante")
    .select("*");

  if (error) {
    throw new Error(error.message);
  }

  return restaurantes;
}
export async function findById(id_restaurante:number){
  const {data, error} = await supabase.from('restaurante').select('*').eq('id_restaurante', id_restaurante).maybeSingle();
  if(error){
    throw new Error(error.message);
  }
  return data;
}

