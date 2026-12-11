import initialData from "./data/data.json" with { type: "json" };
import columns from "./data/columns.json" with { type: "json" };
import formOptions from "./data/formOptions.json" with { type: "json" };

// One array is the source of truth for both the Form callback and the Table.
const appState = {
    data: [...initialData]
};

const form = new window.ks.jsonToDom.form.class.Form({
    columns,
    options: formOptions,
    actions: {
        onSubmit: (businessObject) => {
            console.log("businessObject : ", businessObject);

            const formData = new FormData(document.forms[0]); // [0.6.5]
            const data = Object.fromEntries(formData.entries()); // [0.6.5]

            console.log(data);
            sendData(data).then();
        },
        onCancel: () => {
            document.getElementById("submit-result").textContent = "Form reset.";
        }
    }
});

async function sendData(inJson) {
    const response = await fetch('/api/v1/clinics', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(inJson)
    });

    const data = await response.json();
    console.log(data);
}

form.render({
    targetContainerId: "form-container",
    type: "simple"
});

async function getData() {
    const response = await fetch('/api/v1/clinics');
    const data = await response.json();
    console.log(data);
};

getData().then();