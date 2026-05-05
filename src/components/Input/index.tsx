import type { RegisterOptions, UseFormRegister } from "react-hook-form";

interface InputProps{
    type: string;
    placeholder: string;
    name: string;
    register: UseFormRegister<any>;
    error?: string;
    rules?: RegisterOptions;
}

export function Input({name, placeholder, type, register, rules, error}: InputProps){
    return(
        <div>
            <input className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-yellow-600 transition-colors w-full"
                type={type} 
                placeholder={placeholder}
                {...register(name, rules)}
                id={name}
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    )
}