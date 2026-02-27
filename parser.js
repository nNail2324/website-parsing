// @todo: напишите здесь код парсера
function findSelectorByAttribute(selector, attributeName, value) {
    const query = document.querySelectorAll(selector);

    for (const element of query) {
        if (element.getAttribute(attributeName) === value) {
            return element;
        }
    };
}

function cutAndChangeCurrency(text) { //Преобразование знака валюты в текст
    const sign = text.trim().slice(0, 1);

    if (sign === '₽') {
        return 'RUB';
    } else if (sign === '$') {
        return 'USD';
    } else if (sign === '€') {
        return 'EUR';
    }
}

function parseMeta() {
    const [title, _] = document.querySelector('head title').textContent.split(' — ');
    const description = findSelectorByAttribute('meta', 'name', 'description').content;
    const keywords = findSelectorByAttribute('meta', 'name', 'keywords').content.split(', ');
    const language = document.querySelector('html').lang;
    const opengraph = {
        title: findSelectorByAttribute('meta', 'property', 'og:title').content.split(' —')[0],
        image: findSelectorByAttribute('meta', 'property', 'og:image').content,
        type: findSelectorByAttribute('meta', 'property', 'og:type').content
    };

    return {title, description, keywords, language, opengraph};

}

function parseProduct() {
    const id = document.querySelector('.product').dataset.id;
    const name = document.querySelector('.title').textContent;
    const isLiked = document.querySelector('.like').classList.contains('active');
    const price = parseInt(document.querySelector('.price').firstChild.textContent.trim().slice(1));
    const oldPrice = parseInt(document.querySelector('.price span').textContent.slice(1));
    const discount = oldPrice - price > 0 ? oldPrice - price : 0;
    const discountPercent = `${((1 - price / oldPrice) * 100).toFixed(2)}%`;
    const currency = cutAndChangeCurrency(document.querySelector('.price').textContent);
    const description = Array.from(document.querySelectorAll('.description'))
        .reduce((acc, curentValue) => {
            if (curentValue.hasAttribute('class')) {
                curentValue.removeAttribute('class');
            }

            acc += curentValue.innerHTML.trim();

            return acc;
        }, '');

    const tags = Array.from(document.querySelectorAll('.tags span'))
        .reduce((acc, curentValue) => {
            if (curentValue.className === 'green') {
                if (!acc.category) {
                    acc.category = [];
                }
                acc.category.push(curentValue.textContent);
            } else if (curentValue.className === 'red') {
                if (!acc.discount) {
                    acc.discount = [];
                }
                acc.discount.push(curentValue.textContent);
            } else if (curentValue.className === 'blue') {
                if (!acc.label) {
                    acc.label = [];
                }
                acc.label.push(curentValue.textContent);
            }

            return acc;
        }, {});

    const properties = Array.from(document.querySelectorAll('.properties li'))
        .reduce((acc, curentValue) => {
            let text = curentValue.textContent.trim();
            let [key, value] = text.split('\n');

            return{...acc, [key]: value.trim()};
        }, {});

    const images = Array.from(document.querySelectorAll('nav img'))
        .reduce((acc, curentValue) => {
            let preview = curentValue.src;
            let full = curentValue.dataset.src;
            let alt = curentValue.alt;

            acc.push({preview, full, alt});

            return acc;
        }, [])

    return {
        id, 
        name, 
        isLiked, 
        tags, 
        price, 
        oldPrice, 
        discount, 
        discountPercent, 
        currency, 
        properties, 
        description, 
        images
    };
}

function parseSuggested() {
    const suggestedList = [];
    const item = Array.from(document.querySelectorAll('.suggested article'));

    item.forEach(currentValue => {
        let name = currentValue.querySelector('h3').textContent;
        let description = currentValue.querySelector('p').textContent;
        let image = currentValue.querySelector('img').src;
        let price = currentValue.querySelector('b').textContent.slice(1);
        let currency = cutAndChangeCurrency(currentValue.querySelector('b').textContent);

        suggestedList.push({name, description, image, price, currency});
    })
    
    return suggestedList;
}

function parseReviews() {
    const reviewsList = [];
    const item = Array.from(document.querySelectorAll('.reviews article'));

    item.forEach(currentValue => {
        let rating = currentValue.querySelectorAll('.rating .filled').length;
        let author = {
            avatar: currentValue.querySelector('.author img').src,
            name: currentValue.querySelector('.author span').textContent
        };
        let title = currentValue.querySelector('.title').textContent;
        let description = currentValue.querySelector('p').textContent;
        let date = currentValue.querySelector('i').textContent.replaceAll('/', '.');

        reviewsList.push({rating, author, title, description, date});
    })
    
    return reviewsList;
}

function parsePage() {
    return {
        meta: parseMeta(),
        product: parseProduct(),
        suggested: parseSuggested(),
        reviews: parseReviews(),
    };
}

window.parsePage = parsePage;