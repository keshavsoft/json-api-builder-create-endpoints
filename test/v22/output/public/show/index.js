import columns from "./columns.json" with { type: "json" };

async function getData() {
    const response = await fetch("http://localhost:3000/api/v1/clinics");
    const data = await response.json();
    console.log(data);
    return await data;
};

const start = async () => {
    try {
        const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
        if (!TableClass) {
            console.error("Table class not found on window.ks");
            return;
        }
        const data = await getData();

        // Table 1: Data & options in constructor; type & container in render()
        const table = new TableClass({
            data,
            columns,
            options: {
                search: {
                    showLabel: true,
                    showHelper: true,
                    showInput: true
                },
                options: {
                    showButton: true,
                    showEditButton: true,
                    showDeleteButton: true
                },
                serial: true
            }
        });

        table.render({
            targetContainerId: "table-container-1",
            type: "simple"
        });
    } catch (err) {
        console.error("Error rendering v10 tables:", err);
    }
};

start();