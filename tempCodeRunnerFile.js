
const btnMenu = document.getElementById('btn-menu');
const menu = document.getElementById('menu-mobile');
const overlay = document.getElementById('overlay-menu');
const header = document.querySelector('header');

// Alterna abertura do menu (toggle)
btnMenu.addEventListener('click', () => {
    menu.classList.toggle('abrir-menu');
});

// Fecha apenas quando clicar no botão fechar ou no overlay
const btnFechar = menu.querySelector('.btn-fechar');
if (btnFechar) btnFechar.addEventListener('click', () => menu.classList.remove('abrir-menu'));
if (overlay) overlay.addEventListener('click', () => menu.classList.remove('abrir-menu'));

// Calcula a altura do header e atualiza a variável CSS --header-h
function updateHeaderHeight() {
    if (!header) return;
    const h = header.offsetHeight;
    document.documentElement.style.setProperty('--header-h', h + 'px');
}

window.addEventListener('load', updateHeaderHeight);
window.addEventListener('resize', updateHeaderHeight);
// Também atualiza quando o usuário abre/fecha o menu (pois o header pode mudar visualmente)
btnMenu && btnMenu.addEventListener('click', () => setTimeout(updateHeaderHeight, 220));

// --- Lightbox/modal para projetos (abrir ao clicar nas .img-port) ---
const projectModal = document.getElementById('project-modal');
const pmImg = projectModal && projectModal.querySelector('.pm-img');
const pmCaption = projectModal && projectModal.querySelector('.pm-caption');
const pmClose = projectModal && projectModal.querySelector('.pm-close');

function openProjectModal(src, caption){
    if (!projectModal) return;
    if (pmImg) pmImg.src = src;
    if (pmCaption) pmCaption.textContent = caption || '';
    projectModal.classList.add('open');
    document.documentElement.classList.add('modal-open');
    projectModal.setAttribute('aria-hidden', 'false');
}

function closeProjectModal(){
    if (!projectModal) return;
    projectModal.classList.remove('open');
    document.documentElement.classList.remove('modal-open');
    projectModal.setAttribute('aria-hidden', 'true');
    if (pmImg) pmImg.src = '';
}

// Delegação: adicionar listeners a cada .img-port
document.querySelectorAll('.img-port').forEach(item => {
    // abrir com clique
    item.addEventListener('click', () => {
        const src = item.getAttribute('data-image') || '';
        const caption = item.querySelector('.overlay') ? item.querySelector('.overlay').textContent.trim() : '';
        openProjectModal(src, caption);
    });
    // abrir com Enter/Space quando focado
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            item.click();
        }
    });
});

// fechar ao clicar no close ou fora do conteúdo
if (pmClose) pmClose.addEventListener('click', closeProjectModal);
if (projectModal) projectModal.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
});

// fechar com Esc
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
});

// --- Tratamento do formulário de contato via AJAX ---
const contactForm = document.querySelector('form[action*="formsubmit"]');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const submitBtn = contactForm.querySelector('input[type="submit"]');
        const originalText = submitBtn.value;
        
        // Mostrar loading
        submitBtn.value = 'Enviando...';
        submitBtn.disabled = true;
        
        // Enviar via fetch
        fetch(contactForm.action, {
            method: 'POST',
            body: formData
        })
        .then(response => {
            // Sucesso: limpar form e mostrar mensagem
            contactForm.reset();
            submitBtn.value = 'Enviado! ✓';
            submitBtn.style.backgroundColor = '#ff003c';
            submitBtn.style.color = '#fff';
            
            // Voltar ao normal após 3 segundos
            setTimeout(() => {
                submitBtn.value = originalText;
                submitBtn.disabled = false;
                submitBtn.style.backgroundColor = '';
                submitBtn.style.color = '';
            }, 3000);
        })
        .catch(error => {
            console.error('Erro ao enviar:', error);
            submitBtn.value = 'Erro, tente novamente';
            submitBtn.disabled = false;
            
            setTimeout(() => {
                submitBtn.value = originalText;
            }, 3000);
        });
    });
}

// --- Carrossel de projetos com drag infinito ---
const carouselTrack = document.getElementById('carousel-track');
const carouselItems = document.querySelectorAll('.carousel-item');

if (carouselTrack && carouselItems.length > 0) {
    let currentIndex = 0;
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    const itemCount = carouselItems.length;

    // Função para atualizar a posição
    function updateCarousel() {
        // Remover 'center' de todos
        carouselItems.forEach(item => item.classList.remove('center'));
        
        // Normalizar índice para exibição (0 a itemCount-1)
        let displayIndex = ((currentIndex % itemCount) + itemCount) % itemCount;
        
        // Adicionar 'center' ao item atual
        carouselItems[displayIndex].classList.add('center');

        // Calcular a translação
        const itemWidth = carouselItems[0].offsetWidth + 30; // 30px é o gap
        const centerOffset = window.innerWidth / 2 - itemWidth / 2;
        currentTranslate = -currentIndex * itemWidth + centerOffset;
        
        carouselTrack.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        carouselTrack.style.transform = `translateX(${currentTranslate}px)`;
    }

    // Mouse/Touch events para drag
    carouselTrack.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        prevTranslate = currentTranslate;
        carouselTrack.style.transition = 'none';
        carouselTrack.style.cursor = 'grabbing';
    });

    carouselTrack.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const x = e.clientX;
        const walk = (x - startX);
        carouselTrack.style.transform = `translateX(${prevTranslate + walk}px)`;
    });

    carouselTrack.addEventListener('mouseup', (e) => {
        isDragging = false;
        carouselTrack.style.cursor = 'grab';
        
        const dragDistance = startX - e.clientX;
        const threshold = 50;

        if (Math.abs(dragDistance) > threshold) {
            if (dragDistance > 0 && currentIndex < itemCount - 1) {
                currentIndex++;
            } else if (dragDistance < 0 && currentIndex > 0) {
                currentIndex--;
            }
        }
        
        updateCarousel();
    });

    carouselTrack.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            updateCarousel();
        }
    });

    // Clique em um item para abrir no modal
    carouselItems.forEach((item) => {
        item.addEventListener('click', () => {
            const src = item.getAttribute('data-image') || '';
            const caption = item.getAttribute('data-label') || '';
            openProjectModal(src, caption);
        });
    });

    // Inicializar carrossel
    updateCarousel();
    window.addEventListener('resize', updateCarousel);
}
