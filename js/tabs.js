class Tabs {
    constructor(buttons, panels, onSelect) {
        this.buttons = buttons;
        this.panels = panels;

        this.buttons.forEach((button, index) => {
            button.onclick = () => {
                this.select(index);
                onSelect(index);
            };
        });
    }

    select(index) {
        this.buttons.forEach((button, i) => {
            if (i === index)
                button.classList.add('active');
            else
                button.classList.remove('active');
        });

        this.panels.forEach((panel, i) => {
            panel.hidden = i !== index;
        });
    }
}

export { Tabs };
