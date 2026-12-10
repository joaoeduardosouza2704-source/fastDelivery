import { supabase } from "../db.js";

export async function findById(id_cliente:number){
    const {data,error} = await supabase.from('cliente').select("*").eq('id_cliente', id_cliente).maybeSingle();
    if(error){
        throw new Error(error);
    }
    return data;
    
}