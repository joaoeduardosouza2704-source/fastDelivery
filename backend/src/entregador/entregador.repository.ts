import { supabase } from "../db.js";

export async function getbyID(id_entregador:number){
    const {data:entregador, error:errorEntregador} = await supabase.from("entregador").select("*").eq("id_entregador", id_entregador).maybeSingle();
    if(errorEntregador){
        throw new Error("Erro ao consultar entregador : ${errorEntregador.message}");
    }
    return entregador;

    
}