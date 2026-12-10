import { supabase } from "../db.js";


export async function listAll(id_restaurante:number){
        const {data,error} = await supabase.from('cardapio').select('*').eq('id_restaurante', id_restaurante);
        if(error){
            throw new Error('Erro ao buscar cardápio');
        }
        return data;

}
export async function findById(id_produto:number){
    const {data,error} = await supabase.from('cardapio').select("*").eq('id_produto',id_produto).maybeSingle();
    if(error){
        throw new Error(error?.message);
    }
    return data;
}
