import { model, models, Schema } from "mongoose";

const UserInterfaceSchema = new Schema({
    bannersSection: {
        grid: {

            type: Array,
            default: []

        },
        full: {
            type: Array,
            default: []
        },
        block: {

            type: Array,
            default: []

        }
    },
    carouselSection: {
        type: Array,
        default: []
    },
    categoriesSection: {
        type: Object,
        default: {}
    },
});

export const UserInterface = models?.UserInterface || model('UserInterface', UserInterfaceSchema);
