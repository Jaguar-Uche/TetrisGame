import { useNavigate } from "react-router-dom";

const FormHeader = () => {
  const navigate = useNavigate();
  function goBack() {
    navigate("/");
    window.location.reload();
  }
  return (
    <header className="h-20 bg-[#6a6a6a] border-b-2 border-black flex items-center justify-between px-10">
      <button
        onClick={goBack}
        className="font-bold text-2xl uppercase cursor-pointer 
        transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:text-white"
      >
        ← Back
      </button>

      <div />
    </header>
  );
};

export default FormHeader;
