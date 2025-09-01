// Calculadora de Notas CEP IV - Dados Temporários - Versão Final
document.addEventListener('DOMContentLoaded', function() {
    initializeCalculator();
    addInteractiveFeatures();
});

function initializeCalculator() {
    const calculateBtn = document.getElementById('calculateBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    calculateBtn.addEventListener('click', calculateGrades);
    clearBtn.addEventListener('click', clearAllData);
    
    // Adicionar listeners para cálculo em tempo real
    const inputs = document.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('input', debounce(calculateGrades, 500));
    });
}

function parseGradeInput(value) {
    // Converter vírgula para ponto e retornar número
    if (!value || value.trim() === '') return 0;
    return parseFloat(value.replace(',', '.')) || 0;
}

function getInputValues() {
    return {
        formativaNPC1: parseGradeInput(document.getElementById('formativaNPC1').value),
        somativaNPC1: parseGradeInput(document.getElementById('somativaNPC1').value),
        formativaNPC2: parseGradeInput(document.getElementById('formativaNPC2').value),
        somativaNPC2: parseGradeInput(document.getElementById('somativaNPC2').value)
    };
}

function calculateGrades() {
    const values = getInputValues();
    
    // Verificar se pelo menos uma nota foi inserida
    const hasAnyValue = Object.values(values).some(value => value > 0);
    if (!hasAnyValue) {
        showNoDataMessage();
        return;
    }
    
    // Cálculos baseados na lógica original
    const calculations = performCalculations(values);
    
    // Atualizar tabela
    updateGradesTable(calculations);
    
    // Atualizar cards de resumo
    updateSummaryCards(calculations);
    
    // Calcular e mostrar pontos mínimos para aprovação
    showMinimumPointsForApproval(calculations, values);
    
    // Mostrar conteúdo promocional
    showPromotionalContent(calculations);
    
    // Mostrar mensagens motivacionais
    showMotivationalMessages(calculations);
}

function performCalculations(values) {
    const { formativaNPC1, somativaNPC1, formativaNPC2, somativaNPC2 } = values;
    
    // Cálculo NPC I (média entre formativa e somativa)
    const npc1 = (formativaNPC1 + somativaNPC1) / 2;
    
    // Cálculo NPC II (média entre formativa e somativa)
    const npc2 = (formativaNPC2 + somativaNPC2) / 2;
    
    // Total NPC (soma dos NPCs)
    const totalNPC = npc1 + npc2;
    
    // Arredondamento específico: apenas para Total NPC quando for 13.8
    const totalNPCArredondado = totalNPC === 13.8 ? 14 : Math.round(totalNPC * 10) / 10;
    
    // Média Final (média dos NPCs)
    const mediaFinal = totalNPC / 2;
    
    // Situação
    const aprovado = totalNPC >= 14;
    const situacao = aprovado ? 'Aprovado' : 'Em progresso';
    
    return {
        formativaNPC1: {
            valor: formativaNPC1,
            arredondado: Math.round(formativaNPC1 * 10) / 10
        },
        somativaNPC1: {
            valor: somativaNPC1,
            arredondado: Math.round(somativaNPC1 * 10) / 10
        },
        npc1: {
            valor: npc1,
            arredondado: Math.round(npc1 * 10) / 10
        },
        formativaNPC2: {
            valor: formativaNPC2,
            arredondado: Math.round(formativaNPC2 * 10) / 10
        },
        somativaNPC2: {
            valor: somativaNPC2,
            arredondado: Math.round(somativaNPC2 * 10) / 10
        },
        npc2: {
            valor: npc2,
            arredondado: Math.round(npc2 * 10) / 10
        },
        totalNPC: {
            valor: totalNPC,
            arredondado: totalNPCArredondado
        },
        mediaFinal: {
            valor: mediaFinal,
            arredondado: Math.round(mediaFinal * 10) / 10
        },
        aprovado: aprovado
    };
}

function updateGradesTable(calculations) {
    const tableBody = document.getElementById('gradesTableBody');
    
    const rows = [
        ['Formativa NPC I', calculations.formativaNPC1],
        ['Somativa NPC I', calculations.somativaNPC1],
        ['NPC I', calculations.npc1],
        ['Formativa NPC II', calculations.formativaNPC2],
        ['Somativa NPC II', calculations.somativaNPC2],
        ['NPC II', calculations.npc2],
        ['Total (NPC I + NPC II)', calculations.totalNPC],
        ['Média Final', calculations.mediaFinal]
    ];
    
    tableBody.innerHTML = '';
    
    rows.forEach((row, index) => {
        const [nome, dados] = row;
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        tr.style.animationDelay = `${index * 0.1}s`;
        
        tr.innerHTML = `
            <td><strong>${nome}</strong></td>
            <td>${dados.valor.toFixed(1)}</td>
            <td>${dados.arredondado.toFixed(1)}</td>
        `;
        
        // Adicionar interatividade
        addRowInteractivity(tr);
        
        tableBody.appendChild(tr);
    });
}

function updateSummaryCards(calculations) {
    // Status Geral
    const generalStatusElement = document.getElementById('generalStatus');
    if (calculations.aprovado) {
        generalStatusElement.textContent = 'APROVADO ✅';
        generalStatusElement.parentElement.className = 'summary-card approved';
    } else {
        generalStatusElement.textContent = 'EM PROGRESSO 📚';
        generalStatusElement.parentElement.className = 'summary-card progress';
    }
    
    // Média Final
    const finalGradeElement = document.getElementById('finalGrade');
    finalGradeElement.textContent = calculations.mediaFinal.arredondado.toFixed(1);
    
    // Total NPC
    const totalNPCElement = document.getElementById('totalNPC');
    totalNPCElement.textContent = calculations.totalNPC.arredondado.toFixed(1);
    if (calculations.totalNPC.valor >= 14) {
        totalNPCElement.parentElement.className = 'summary-card approved';
    } else {
        totalNPCElement.parentElement.className = 'summary-card progress';
    }
    
    // Adicionar animação aos números
    animateNumbers();
}

function showMinimumPointsForApproval(calculations, currentValues) {
    const minimumPointsSection = document.getElementById('minimumPointsSection');
    const minimumPointsText = document.getElementById('minimumPointsText');
    const minimumPointsExplanation = document.getElementById('minimumPointsExplanation');
    
    if (calculations.aprovado) {
        minimumPointsSection.style.display = 'none';
        return;
    }
    
    // Calcular pontos necessários para chegar a 14
    const totalAtual = calculations.totalNPC.valor;
    const pontosNecessarios = 14 - totalAtual;
    
    // Encontrar a menor nota que pode ser aumentada para atingir a meta
    const notas = [
        { nome: 'Formativa NPC I', valor: currentValues.formativaNPC1, max: 10 },
        { nome: 'Somativa NPC I', valor: currentValues.somativaNPC1, max: 10 },
        { nome: 'Formativa NPC II', valor: currentValues.formativaNPC2, max: 10 },
        { nome: 'Somativa NPC II', valor: currentValues.somativaNPC2, max: 10 }
    ];
    
    // Calcular quanto cada nota precisa aumentar individualmente
    let melhorOpcao = null;
    let menorAumento = Infinity;
    
    notas.forEach(nota => {
        if (nota.valor < nota.max) {
            // Para NPC I: aumento na nota afeta o NPC I que é dividido por 2
            // Para NPC II: aumento na nota afeta o NPC II que é dividido por 2
            // O impacto no total é o aumento dividido por 2
            const aumentoNecessario = pontosNecessarios * 2;
            const notaFinal = nota.valor + aumentoNecessario;
            
            if (notaFinal <= nota.max && aumentoNecessario < menorAumento) {
                menorAumento = aumentoNecessario;
                melhorOpcao = {
                    nome: nota.nome,
                    aumentoNecessario: aumentoNecessario,
                    notaAtual: nota.valor,
                    notaFinal: notaFinal
                };
            }
        }
    });
    
    if (melhorOpcao) {
        minimumPointsText.textContent = `Você precisa de mais ${melhorOpcao.aumentoNecessario.toFixed(1)} pontos`;
        
        const explicacao = `Exemplo: Você tem ${melhorOpcao.notaAtual.toFixed(1)} em ${melhorOpcao.nome}. ` +
                          `Se conseguir ${melhorOpcao.notaFinal.toFixed(1)} nesta avaliação, você atingirá os 14 pontos necessários para aprovação.`;
        
        minimumPointsExplanation.textContent = explicacao;
    } else {
        minimumPointsText.textContent = 'Não é possível atingir 14 pontos com as notas atuais';
        minimumPointsExplanation.textContent = 'Você precisará melhorar em múltiplas avaliações para atingir a meta.';
    }
    
    minimumPointsSection.style.display = 'block';
}

function showPromotionalContent(calculations) {
    // Remover seção existente
    const existingSection = document.querySelector('.promotional-section');
    if (existingSection) {
        existingSection.remove();
    }
    
    // Criar nova seção promocional
    const promotionalSection = document.createElement('section');
    promotionalSection.className = 'promotional-section';
    
    let contentText = '';
    if (calculations.aprovado) {
        contentText = 'Parabéns! Você já passou! No próximo final de semana vou publicar vídeos resumos dos possíveis temas do CEP V.';
    } else {
        contentText = 'Caso ainda precise de pontos, no meu YouTube e Spotify tem vídeos e áudios resumos para o NAS.';
    }
    
    promotionalSection.innerHTML = `
        <h3>Conteúdo Educacional</h3>
        <p class="promotional-content">${contentText}</p>
        <div class="promotional-links">
            <a href="https://youtu.be/tF-wO_BeSr8" target="_blank" class="promotional-link youtube">
                📺 YouTube
            </a>
            <a href="https://open.spotify.com/episode/2NSJ9HnAp1yZcZ3QT83ngC?si=FxA-6GbwQa2L4PwPhrG2_w" target="_blank" class="promotional-link spotify">
                🎵 Spotify
            </a>
        </div>
    `;
    
    // Inserir antes das mensagens motivacionais ou no final
    const motivationSection = document.querySelector('.motivation-section');
    const footer = document.querySelector('.footer');
    
    if (motivationSection) {
        motivationSection.parentNode.insertBefore(promotionalSection, motivationSection);
    } else {
        footer.parentNode.insertBefore(promotionalSection, footer);
    }
}

function showMotivationalMessages(calculations) {
    // Remover seção existente
    const existingSection = document.querySelector('.motivation-section');
    if (existingSection) {
        existingSection.remove();
    }
    
    // Determinar mensagens baseadas no desempenho
    const messages = getMotivationalMessages(calculations);
    
    // Criar nova seção
    const motivationSection = document.createElement('section');
    motivationSection.className = 'motivation-section final-messages';
    
    let messagesHTML = '';
    messages.forEach((message, index) => {
        messagesHTML += `
            <div class="motivation-card" data-message-index="${index}">
                <p class="motivation-text">${message}</p>
            </div>
        `;
    });
    
    motivationSection.innerHTML = `
        <div class="motivation-content">
            <h3>Mensagens de Motivação</h3>
            <p class="motivation-intro">Baseadas no seu desempenho atual:</p>
            <div class="motivation-cards-container">
                ${messagesHTML}
            </div>
            <div class="anatomical-decoration">
                <img src="chalk_skeleton.png" alt="Desenho anatômico do esqueleto" class="anatomy-img skeleton">
            </div>
        </div>
    `;
    
    // Inserir antes do footer
    const footer = document.querySelector('.footer');
    footer.parentNode.insertBefore(motivationSection, footer);
    
    // Adicionar interatividade
    addMotivationInteractivity();
}

function getMotivationalMessages(calculations) {
    const messages = [];
    
    if (calculations.aprovado) {
        messages.push("Parabéns! Você alcançou a meta. Continue firme! 🌟");
        messages.push("Excelente trabalho! Seu esforço está dando frutos! 🎉");
        messages.push("Você está no caminho certo para se tornar um grande médico! 👨‍⚕️");
    } else {
        messages.push("Cada passo conta. Foque nas próximas atividades — eu acredito em você! 🙌");
        messages.push("Não desista! Você tem potencial para alcançar seus objetivos! 💪");
        
        if (calculations.totalNPC.valor >= 10) {
            messages.push("Você está quase lá! Mais um pouco de esforço e conseguirá! 🚀");
        } else if (calculations.totalNPC.valor >= 7) {
            messages.push("Bom progresso! Continue estudando e você chegará à meta! 📚");
        } else {
            messages.push("Este é apenas o começo. Com dedicação, você pode melhorar muito! ✨");
        }
    }
    
    return messages;
}

function showNoDataMessage() {
    const tableBody = document.getElementById('gradesTableBody');
    tableBody.innerHTML = `
        <tr>
            <td colspan="3" class="no-data">Insira suas notas acima e clique em "Calcular Notas" para ver os resultados.</td>
        </tr>
    `;
    
    // Resetar cards de resumo
    document.getElementById('generalStatus').textContent = '-';
    document.getElementById('finalGrade').textContent = '-';
    document.getElementById('totalNPC').textContent = '-';
    
    // Esconder seção de pontos mínimos
    document.getElementById('minimumPointsSection').style.display = 'none';
    
    // Remover seções promocional e motivacional
    const existingPromo = document.querySelector('.promotional-section');
    if (existingPromo) {
        existingPromo.remove();
    }
    
    const existingMotivation = document.querySelector('.motivation-section');
    if (existingMotivation) {
        existingMotivation.remove();
    }
}

function clearAllData() {
    // Limpar inputs
    document.querySelectorAll('input[type="text"]').forEach(input => {
        input.value = '';
    });
    
    // Mostrar mensagem de dados vazios
    showNoDataMessage();
    
    // Feedback visual
    const clearBtn = document.getElementById('clearBtn');
    clearBtn.textContent = 'Limpo! ✓';
    setTimeout(() => {
        clearBtn.textContent = 'Limpar Tudo';
    }, 1500);
}

function addRowInteractivity(row) {
    row.addEventListener('mouseenter', function() {
        this.style.backgroundColor = '#f0f8ff';
        this.style.transform = 'scale(1.02)';
        this.style.transition = 'all 0.3s ease';
    });
    
    row.addEventListener('mouseleave', function() {
        this.style.backgroundColor = '';
        this.style.transform = 'scale(1)';
    });
    
    row.addEventListener('click', function() {
        document.querySelectorAll('.grades-table tbody tr').forEach(r => {
            r.classList.remove('highlighted');
        });
        this.classList.add('highlighted');
    });
}

function addMotivationInteractivity() {
    const motivationCards = document.querySelectorAll('.motivation-card');
    
    motivationCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'all 0.6s ease';
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
        
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
            this.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
        });
        
        card.addEventListener('click', function() {
            motivationCards.forEach(c => c.classList.remove('highlighted'));
            this.classList.add('highlighted');
            
            this.style.animation = 'pulse 0.6s ease-in-out';
            setTimeout(() => {
                this.style.animation = '';
            }, 600);
        });
    });
}

function addInteractiveFeatures() {
    // Adicionar efeitos aos botões
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });
    
    // Adicionar efeitos aos cards de resumo
    document.querySelectorAll('.summary-card').forEach(card => {
        card.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
            
            this.style.boxShadow = '0 0 20px rgba(102, 126, 234, 0.5)';
            setTimeout(() => {
                this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
            }, 1000);
        });
    });
    
    // Adicionar toggle de modo escuro
    addDarkModeToggle();
}

function addDarkModeToggle() {
    const toggleButton = document.createElement('button');
    toggleButton.innerHTML = '🌙';
    toggleButton.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.9);
        font-size: 20px;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        transition: all 0.3s ease;
        z-index: 1000;
    `;
    
    toggleButton.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        this.innerHTML = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    });
    
    document.body.appendChild(toggleButton);
}

function animateNumbers() {
    const numberElements = document.querySelectorAll('.grade-text');
    
    numberElements.forEach(element => {
        const finalValue = parseFloat(element.textContent);
        if (!isNaN(finalValue) && finalValue > 0) {
            let currentValue = 0;
            const increment = finalValue / 30;
            
            element.textContent = '0.0';
            
            const counter = setInterval(() => {
                currentValue += increment;
                if (currentValue >= finalValue) {
                    element.textContent = finalValue.toFixed(1);
                    clearInterval(counter);
                } else {
                    element.textContent = currentValue.toFixed(1);
                }
            }, 50);
        }
    });
}

// Função debounce para evitar cálculos excessivos
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

