import { useState } from "react";
import { FormModal, type FormResult } from "./components/FormModal";
import { ModalProvider, useModal } from "./contexts/modal-context/modal-context";

const ModalFormPage = () => {
  /* 여기에 구현해 주세요 */
  return (
    <ModalProvider>
      <div style={{
        height: "150vh", // 스크롤 가능하도록 하기 위해
        backgroundColor: "gray",
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}>
        <ExampleModalForm />
      </div>

    </ModalProvider>
  );
};

const ExampleModalForm = () => {
  const [formResult, setFormResult] = useState<FormResult | null>(null);
  const { open } = useModal();

  const handleOpenModal = async () => {
    const result = await open(({ close, dismiss }) => (
      <FormModal controls={{ close, dismiss }} title="ModalForm" description="ModalForm Description" />
    ));

    console.log('result', result);

    if (result) {
      setFormResult(result as FormResult);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <button onClick={handleOpenModal}>
        Open Modal
      </button>

      {formResult && (
        <div>
          <h2>Form Result</h2>
          <p>Name: {formResult.name}</p>
          <p>Email: {formResult.email}</p>
        </div>
      )}
    </div>
  );
};

export default ModalFormPage;
