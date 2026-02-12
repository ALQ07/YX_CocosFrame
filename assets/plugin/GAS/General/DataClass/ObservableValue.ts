// General/DataClass/ObservableValue.ts
type ValueChangedCallback<T> = (oldValue: T, newValue: T) => void;

export class ObservableValue<T> {
    private _value: T;
    public OnValueChanged?: ValueChangedCallback<T>;

    constructor(initialValue: T) {
        this._value = initialValue;
    }

    public get Value(): T {
        return this._value;
    }

    public set Value(value: T) {
        const oldValue = this._value;
        this._value = value;
        if (this.OnValueChanged) {
            this.OnValueChanged(oldValue, value);
        }
    }
}