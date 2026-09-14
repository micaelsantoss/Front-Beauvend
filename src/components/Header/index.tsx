import { useState } from "react";
import { IoIosSearch } from "react-icons/io";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoCloseOutline, IoLogInOutline, IoLogOutOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/authContext";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");

  const rule = (user?.rule as Array<{ name?: string }> | undefined)?.some(
    (r) => r.name === "RULE_ADRIADMIN"
  )
    ? "admin"
    : "client";

  const navigate = useNavigate();

  function handleLogout() {
    const confirmLogout = window.confirm("Tem certeza que deseja sair da sua conta?");

    if (confirmLogout) {
      logout();
    }
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white flex items-center justify-between h-20 ">
      <header className="flex mx-5 md:mx-10 items-center justify-between h-20 w-full">

        <h1 className="font-bold text-xs lg:text-lg">BEAUVEND</h1>

        <nav className="hidden lg:block">
          <ul className="flex gap-15">
            <li
              className="
                cursor-pointer text-[#504444]
                relative
                after:absolute after:bottom-0 after:left-0
                after:h-[2px] after:w-full after:bg-[#504444]
                after:scale-x-0 after:origin-left
                after:transition-transform after:duration-300
                hover:after:scale-x-100
              "
              onClick={() => {navigate("/")}}
            >
              Catálogo
            </li>

            {rule === "admin" && (
              <li
                className="
                  cursor-pointer text-[#504444]
                  relative
                  after:absolute after:bottom-0 after:left-0
                  after:h-[2px] after:w-full after:bg-[#504444]
                  after:scale-x-0 after:origin-left
                  after:transition-transform after:duration-300
                  hover:after:scale-x-100
                "
                onClick={() => {navigate("/postedProducts")}}
              >
                Meus anúncios
              </li>
            )} 

            <li
              className="
                cursor-pointer text-[#504444]
                relative
                after:absolute after:bottom-0 after:left-0
                after:h-[2px] after:w-full after:bg-[#504444]
                after:scale-x-0 after:origin-left
                after:transition-transform after:duration-300
                hover:after:scale-x-100
              "
              onClick={() => {navigate("/favorites")}}
            >
              Favoritos
            </li>
          </ul>
        </nav>

        <div className="bg-[#F6F3F2] flex items-center rounded-2xl px-2 py-2">
          <input
            type="text"
            className="border-0 outline-0 w-40 md:w-60 bg-transparent"
            placeholder="Buscar no catálogo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <IoIosSearch 
            size={23} 
            className="cursor-pointer" 
            onClick={() => { if(search !== ""){
               navigate(`/searchResponse?text=${search}`)}else{
                alert("Digite algo para buscar no catálogo.")
              }
           }}
          />
        </div>

        {isAuthenticated ? (
          <div className="hidden lg:flex items-center gap-3 pt-1 cursor-pointer text-[#504444]">
            <IoLogOutOutline 
              size={40}
              onClick={handleLogout}
            />
            
            <img 
              src={user?.profilePhoto} alt="Foto perfil" 
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="text-xl">{user?.name}</span>
          </div>
        ) : (
          <div 
            className="flex items-center gap-3 pt-1 cursor-pointer text-[#504444]"
            onClick={() => {navigate("/login")}}
          >
            <IoLogInOutline size={35} className="hidden lg:block cursor-pointer" />
            <span>Login</span>
          </div>
        )}

        <button
          className="lg:hidden cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen
            ? <IoCloseOutline size={30} />
            : <RxHamburgerMenu size={28} />
          }
        </button>

      </header>

      {menuOpen && (
        <nav className="lg:hidden absolute top-20 left-0 w-full bg-white shadow-md z-50 px-10 py-6 flex flex-col gap-5">
            <span
              className="text-[#504444] cursor-pointer text-base border-b border-gray-100 pb-3"
              onClick={() => {setMenuOpen(false); navigate("/")}}
            >
              Catálogo
            </span>

            <span
              className="text-[#504444] cursor-pointer text-base border-b border-gray-100 pb-3"
              onClick={() => {setMenuOpen(false); navigate("/postedProducts")}}
            >
              Meus anúncios
            </span>

            <span
              className="text-[#504444] cursor-pointer text-base border-b border-gray-100 pb-3"
              onClick={() => {setMenuOpen(false); navigate("/favorites")}}
            >
              Favoritos
            </span>
          
          {isAuthenticated ? (
            
            <div className="flex justify-between">
              <div className="flex items-center gap-3 pt-1 cursor-pointer text-[#504444]">
                <img 
                  src={user?.profilePhoto} alt="Foto perfil" 
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span>{user?.name}</span>
              </div>
              <div className="flex items-center gap-3 pt-1 cursor-pointer text-[#504444]">
                <IoLogOutOutline size={22} />
                <span>Sair</span>
              </div>
            </div>
            
          ) : (
            <div 
              className="flex items-center gap-3 pt-1 cursor-pointer text-[#504444]"
              onClick={() => {navigate("/login")}}
            >
              <IoLogInOutline size={22} />
              <span>Login</span>
            </div>
          )}
        </nav>
      )}
    </div>
  );
}