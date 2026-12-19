import columns from "./columns.json" with { type: "json" };

const start = async () => {
    try {
        const TableClass = window.ks?.jsonToDom?.table?.class?.Table;
        if (!TableClass) {
            console.error("Table class not found on window.ks");
            return;
        }

        const respsonse = await fetch("/api/receipts/show-all");
        const data = await respsonse.json();
        // Table 1: Data & options in constructor; type & container in render()
        const table1 = new TableClass({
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

        table1.render({
            targetContainerId: "table-container-1",
            type: "withFooter"
        });
        console.log("Table 1 (v10) rendered:", table1);


    } catch (err) {
        console.error("Error rendering v10 tables:", err);
    }
};

start().then();