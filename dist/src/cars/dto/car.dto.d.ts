export declare class CreateCarDto {
    family_id: string;
    name: string;
    brand?: string;
    model?: string;
    registration_number?: string;
    fuel_type?: string;
    default_driver_staff_id?: string;
}
export declare class CreateFuelLogDto {
    car_id: string;
    driver_staff_id?: string;
    fuel_date: string;
    amount_bdt: number;
    litres?: number;
    odometer?: number;
    fuel_station?: string;
    receipt_url?: string;
}
